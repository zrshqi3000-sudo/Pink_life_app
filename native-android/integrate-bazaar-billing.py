from pathlib import Path
import os, re, shutil

root = Path("android")
app_gradle = root / "app" / "build.gradle"
main_java = root / "app" / "src" / "main" / "java" / "com" / "zahra" / "pinklife" / "MainActivity.java"
plugin_src = Path("native-android/BazaarBillingPlugin.kt")
plugin_dst = root / "app" / "src" / "main" / "java" / "com" / "zahra" / "pinklife" / "BazaarBillingPlugin.kt"
key = "".join(os.environ.get("BAZAAR_RSA_PUBLIC_KEY", "").split())
if not key:
    raise SystemExit("Missing BAZAAR_RSA_PUBLIC_KEY repository secret")
if not re.fullmatch(r"[A-Za-z0-9+/=]+", key):
    raise SystemExit("BAZAAR_RSA_PUBLIC_KEY must contain only the Base64 public-key characters (spaces and line breaks are ignored)")

# Register the Kotlin Gradle plugin and JitPack repository.
root_gradle = root / "build.gradle"
g = root_gradle.read_text()
if "org.jetbrains.kotlin:kotlin-gradle-plugin" not in g:
    g = g.replace("dependencies {", "dependencies {\n        classpath 'org.jetbrains.kotlin:kotlin-gradle-plugin:2.0.21'", 1)
if "https://jitpack.io" not in g:
    g = g.replace("mavenCentral()", "mavenCentral()\n        maven { url 'https://jitpack.io' }")
root_gradle.write_text(g)

# Configure app Kotlin compilation, Poolakey and the RSA key as a generated build constant.
a = app_gradle.read_text()
if "kotlin-android" not in a:
    a = a.replace("apply plugin: 'com.android.application'", "apply plugin: 'com.android.application'\napply plugin: 'kotlin-android'")
if "implementation 'com.github.cafebazaar.Poolakey:poolakey:2.3.0'" not in a:
    a = a.replace("dependencies {", "dependencies {\n    implementation 'com.github.cafebazaar.Poolakey:poolakey:2.3.0'", 1)
if "buildFeatures {" not in a:
    a = a.replace("android {", "android {\n    buildFeatures { buildConfig true }", 1)
if "BAZAAR_RSA_PUBLIC_KEY" not in a:
    escaped = key.replace("\\\\", "\\\\\\\\").replace('"', '\\"')
    field = """        buildConfigField 'String', 'BAZAAR_RSA_PUBLIC_KEY', '\"{}\"'""".format(escaped)
    a = a.replace("defaultConfig {", "defaultConfig {\n" + field, 1)
app_gradle.write_text(a)

# Install the native bridge and register it in Capacitor 7's generated MainActivity.
plugin_dst.parent.mkdir(parents=True, exist_ok=True)
shutil.copyfile(plugin_src, plugin_dst)
main_java.parent.mkdir(parents=True, exist_ok=True)
shutil.copyfile(Path("native-android/MainActivity.java"), main_java)
print("Cafe Bazaar Poolakey 2.3.0 native bridge integrated.")
