DADU DADI RUN — ANDROID APK BUILD GUIDE
=======================================

This ZIP contains the complete Capacitor Android project (with Xiaomi Redmi Note 10 Pro 20:9 AMOLED fullscreen, 60 FPS optimizations, offline assets, and your live AdMob + Unity Ads IDs configured).

OPTION 1: Build APK on PC with Android Studio (Recommended)
----------------------------------------------------------
1. Extract this ZIP file.
2. Open Android Studio -> Click "Open" -> Select the `android` folder inside.
3. Wait for Gradle sync to finish.
4. Click top menu: Build -> Build Bundle(s) / APK(s) -> Build APK(s).
5. Your installable APK will be saved at:
   android/app/build/outputs/apk/debug/app-debug.apk

OPTION 2: Build APK via Command Line (macOS / Linux / Windows)
--------------------------------------------------------------
1. Make sure Java JDK 17+ and Android SDK are installed.
2. Run inside the `android` folder:
   - macOS/Linux: ./gradlew assembleDebug
   - Windows:     gradlew.bat assembleDebug
3. Copy `android/app/build/outputs/apk/debug/app-debug.apk` to your Redmi Note 10 Pro and install it!

OPTION 3: Free Cloud APK Build without Installing Android Studio (GitHub)
-------------------------------------------------------------------------
1. Upload the extracted files to a GitHub repository (make sure `.github/workflows/build-apk.yml` is included).
2. Open the "Actions" tab on GitHub -> Run "Build Dadu Dadi Run Android APK".
3. Download the generated `dadu-dadi-run-debug-apk` artifact directly to your phone!

OPTION 4: Play Offline Right Now Without Building APK
-----------------------------------------------------
- Open `dadu-dadi-run.html` directly on your phone browser, OR
- Open the live game URL in Chrome on Android and tap "Install app" / "Add to Home screen".
