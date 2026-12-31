# apk/

Release APKs are copied here after a build. Generated artifacts — do not edit by hand.

## PlateBuilder (React web app)

```powershell
cd ..
npm run build:apk
# Output: apk/platebuilder-1.0.0.apk
```

This builds the web app, bundles `dist/` into `android/app/src/main/assets/www`, and runs
Gradle `assembleRelease` for the native Android WebView shell (`android/`). The release APK
is signed with the debug keystore so it can be sideloaded directly:

```powershell
adb install -r apk\platebuilder-1.0.0.apk
```

Configure a production keystore in `android/app/build.gradle.kts` before publishing to a store.

```powershell
cd ..\Source-Code
flutter build apk --release
Copy-Item ..\Source-Code\build\app\outputs\flutter-apk\app-release.apk .\<app_name>-1.0.0.apk
```

Install on a connected phone with `adb install -r <file>.apk`, or with
`flutter install` from `Source-Code/`.

Release builds currently use the Flutter debug signing config. Configure a production
keystore before publishing to a store.
