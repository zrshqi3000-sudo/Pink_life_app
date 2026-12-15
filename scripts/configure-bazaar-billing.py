from pathlib import Path
import json
import re
import shutil
import sys

root = Path("android")
key = __import__("os").environ.get("BAZAAR_RSA_PUBLIC_KEY", "").strip()
if not key:
    raise SystemExit("Missing BAZAAR_RSA_PUBLIC_KEY secret")

app_gradle = root / "app/build.gradle"
s = app_gradle.read_text()
if "org.jetbrains.kotlin.android" not in s and "kotlin-android" not in s:
    s = s.replace("apply plugin: 'com.android.application'", "apply plugin: 'com.android.application'\napply plugin: 'kotlin-android'", 1)
if "BAZAAR_RSA_PUBLIC_KEY" not in s:
    s = s.replace("defaultConfig {", "defaultConfig {\n        buildConfigField 'String', 'BAZAAR_RSA_PUBLIC_KEY', " + json.dumps(key), 1)
if "com.github.cafebazaar.Poolakey:poolakey:2.3.0" not in s:
    s = s.replace("dependencies {", "dependencies {\n    implementation 'com.github.cafebazaar.Poolakey:poolakey:2.3.0'", 1)
if "buildFeatures {" not in s:
    s = s.replace("android {", "android {\n    buildFeatures { buildConfig true }", 1)
app_gradle.write_text(s)

root_gradle = root / "build.gradle"
s = root_gradle.read_text()
if "kotlin-gradle-plugin" not in s:
    s = s.replace("dependencies {", "dependencies {\n        classpath 'org.jetbrains.kotlin:kotlin-gradle-plugin:2.0.21'", 1)
if "https://jitpack.io" not in s:
    s = s.replace("allprojects {\n    repositories {", "allprojects {\n    repositories {\n        maven { url 'https://jitpack.io' }", 1)
root_gradle.write_text(s)

main = root / "app/src/main/java/com/zahra/pinklife/MainActivity.java"
if not main.exists():
    raise SystemExit(f"MainActivity not found at {main}")
s = main.read_text()
if "BazaarBillingPlugin.class" not in s:
    s = s.replace("public class MainActivity extends BridgeActivity {}", """public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(android.os.Bundle savedInstanceState) {
        registerPlugin(BazaarBillingPlugin.class);
        super.onCreate(savedInstanceState);
    }
}""")
main.write_text(s)

src = Path("native-android/BazaarBillingPlugin.kt")
dest = root / "app/src/main/java/com/zahra/pinklife/BazaarBillingPlugin.kt"
dest.parent.mkdir(parents=True, exist_ok=True)
shutil.copyfile(src, dest)

print("Bazaar Poolakey native bridge configured for Capacitor 7.")
