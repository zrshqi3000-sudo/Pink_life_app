package com.zahra.pinklife

import androidx.activity.ComponentActivity
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import ir.cafebazaar.poolakey.Connection
import ir.cafebazaar.poolakey.ConnectionState
import ir.cafebazaar.poolakey.Payment
import ir.cafebazaar.poolakey.config.PaymentConfiguration
import ir.cafebazaar.poolakey.config.SecurityCheck
import ir.cafebazaar.poolakey.entity.PurchaseState
import ir.cafebazaar.poolakey.request.PurchaseRequest

@CapacitorPlugin(name = "BazaarBilling")
class BazaarBillingPlugin : Plugin() {
    private var payment: Payment? = null
    private var billingConnection: Connection? = null

    private fun getPayment(): Payment {
        payment?.let { return it }
        val key = BuildConfig.BAZAAR_RSA_PUBLIC_KEY.trim()
        if (key.isEmpty()) throw IllegalStateException("کلید پرداخت بازار در نسخه برنامه تنظیم نشده است.")
        return Payment(
            context = context,
            config = PaymentConfiguration(
                localSecurityCheck = SecurityCheck.Enable(key),
                shouldSupportSubscription = true
            )
        ).also { payment = it }
    }

    private fun connectIfNeeded(onReady: () -> Unit, onError: (Throwable) -> Unit) {
        try {
            val p = getPayment()
            if (billingConnection?.getState() == ConnectionState.Connected) {
                onReady()
                return
            }
            billingConnection = p.connect {
                connectionSucceed { onReady() }
                connectionFailed { error -> onError(error) }
                disconnected { }
            }
        } catch (error: Throwable) {
            onError(error)
        }
    }

    @PluginMethod
    fun connect(call: PluginCall) {
        connectIfNeeded(
            onReady = { call.resolve(JSObject().put("connected", true)) },
            onError = { call.reject("اتصال به پرداخت بازار برقرار نشد: ${it.message}", it.message ?: "خطای نامشخص") }
        )
    }

    @PluginMethod
    fun subscribe(call: PluginCall) {
        val productId = call.getString("productId") ?: "pinklife_premium_monthly"
        connectIfNeeded(
            onReady = {
                try {
                    getPayment().subscribeProduct(
                        registry = (activity as? ComponentActivity)?.activityResultRegistry
                            ?: throw IllegalStateException("ActivityResultRegistry در دسترس نیست."),
                        request = PurchaseRequest(
                            productId = productId,
                            payload = "pinklife-premium-monthly"
                        )
                    ) {
                        purchaseSucceed { info ->
                            call.resolve(
                                JSObject()
                                    .put("success", true)
                                    .put("productId", info.productId)
                                    .put("orderId", info.orderId)
                            )
                        }
                        purchaseCanceled {
                            call.reject("خرید توسط کاربر لغو شد.")
                        }
                        purchaseFailed { error ->
                            call.reject("خرید اشتراک ناموفق بود: ${error.message}", error.message ?: "خطای نامشخص")
                        }
                        failedToBeginFlow { error ->
                            call.reject("باز کردن درگاه بازار ناموفق بود: ${error.message}", error.message ?: "خطای نامشخص")
                        }
                    }
                } catch (error: Throwable) {
                    call.reject("شروع خرید اشتراک ممکن نشد: ${error.message}", error.message ?: "خطای نامشخص")
                }
            },
            onError = { call.reject("اتصال به بازار برقرار نشد: ${it.message}", it.message ?: "خطای نامشخص") }
        )
    }

    @PluginMethod
    fun subscriptionStatus(call: PluginCall) {
        connectIfNeeded(
            onReady = {
                try {
                    getPayment().getSubscribedProducts {
                        querySucceed { purchases ->
                            val active = purchases.any {
                                it.productId == "pinklife_premium_monthly" &&
                                    it.purchaseState == PurchaseState.PURCHASED
                            }
                            call.resolve(
                                JSObject()
                                    .put("active", active)
                                    .put("productId", "pinklife_premium_monthly")
                            )
                        }
                        queryFailed { error ->
                            call.reject("بررسی وضعیت اشتراک از بازار ناموفق بود: ${error.message}", error.message ?: "خطای نامشخص")
                        }
                    }
                } catch (error: Throwable) {
                    call.reject("بررسی اشتراک ممکن نشد: ${error.message}", error.message ?: "خطای نامشخص")
                }
            },
            onError = { call.reject("اتصال برای بازیابی اشتراک برقرار نشد: ${it.message}", it.message ?: "خطای نامشخص") }
        )
    }

    override fun handleOnDestroy() {
        billingConnection?.disconnect()
        billingConnection = null
        payment = null
        super.handleOnDestroy()
    }
}
