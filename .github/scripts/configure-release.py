from pathlib import Path
import os

gradle = Path("android/app/build.gradle")
if not gradle.exists():
    raise SystemExit("Generated Android app/build.gradle was not found.")

required = [
    "ANDROID_KEYSTORE_PATH",
    "ANDROID_KEYSTORE_PASSWORD",
    "ANDROID_KEY_ALIAS",
    "ANDROID_KEY_PASSWORD",
]
missing = [name for name in required if not os.environ.get(name)]
if missing:
    raise SystemExit("Missing signing environment variables: " + ", ".join(missing))

source = gradle.read_text(encoding="utf-8")
if "signingConfigs {" in source and "signingConfig signingConfigs.release" in source:
    raise SystemExit("Release signing is already configured; refusing to patch twice.")

marker = "    buildTypes {"
if marker not in source:
    raise SystemExit("Could not find the Android buildTypes block; no changes made.")

signing = """    signingConfigs {
        release {
            storeFile file(System.getenv("ANDROID_KEYSTORE_PATH"))
            storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
            keyAlias System.getenv("ANDROID_KEY_ALIAS")
            keyPassword System.getenv("ANDROID_KEY_PASSWORD")
        }
    }

"""
source = source.replace(marker, signing + marker, 1)

build_types_pos = source.index(marker) + len(signing)
release_pos = source.find("release {", build_types_pos)
if release_pos == -1:
    raise SystemExit("Could not find release build type; no changes made.")

insert_at = release_pos + len("release {")
source = source[:insert_at] + "\n            signingConfig signingConfigs.release" + source[insert_at:]
gradle.write_text(source, encoding="utf-8")
print("Configured Android Release signing.")
