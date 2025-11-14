# Deployment Guide

Complete guide for building and deploying the Warehouse Container Management App to both Android and iOS platforms.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Android Deployment](#android-deployment)
4. [iOS Deployment](#ios-deployment)
5. [CI/CD Integration](#cicd-integration)
6. [Troubleshooting](#troubleshooting)

## Prerequisites

### Development Machine Setup

**For Android:**
- Java JDK 11 or higher
- Android Studio (latest stable version)
- Android SDK (API level 33)
- Android Build Tools
- Android Emulator or physical device

**For iOS (macOS only):**
- macOS Monterey or later
- Xcode 14+
- CocoaPods (`sudo gem install cocoapods`)
- iOS Simulator or physical iPhone/iPad
- Apple Developer Account ($99/year for distribution)

**For Both:**
- Node.js 18+ (`node --version`)
- npm or yarn
- Git
- Text editor (VS Code recommended)

## Environment Setup

### 1. Install Project Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd warehouse-container-mgmt-app

# Install Node.js dependencies
npm install

# Install iOS dependencies (macOS only)
cd ios
pod install
cd ..
```

### 2. Configure API Credentials

**Create `.env` file:**
```bash
cp .env.example .env
```

**Edit `.env` with your credentials:**
```env
GOOGLE_API_KEY=AIzaSyDOCAbC123dEf456GhI789jKl01-MnO
SPREADSHEET_ID=1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms
BOX_CLIENT_ID=abc123xyz789
BOX_CLIENT_SECRET=secret_key_here
BOX_ACCESS_TOKEN=access_token_here
BOX_FOLDER_ID=123456789
ADMIN_EMAIL=admin@yourcompany.com
```

**Update `src/config/config.ts`:**
```typescript
export const CONFIG = {
  GOOGLE_SHEETS: {
    API_KEY: 'YOUR_ACTUAL_API_KEY',
    SPREADSHEET_ID: 'YOUR_ACTUAL_SPREADSHEET_ID',
    SHEET_NAME: 'Containers',
  },
  // ... rest of config
};
```

### 3. Test the App Locally

**Start Metro Bundler:**
```bash
npm start
```

**Run on iOS (in new terminal):**
```bash
npm run ios
```

**Run on Android (in new terminal):**
```bash
npm run android
```

## Android Deployment

### Step 1: Generate Release Keystore

```bash
cd android/app

keytool -genkeypair -v -storetype PKCS12 \
  -keystore warehouse-release-key.keystore \
  -alias warehouse-key-alias \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000

# You'll be prompted for:
# - Keystore password (SAVE THIS!)
# - Key password (SAVE THIS!)
# - Your name, organization, etc.

cd ../..
```

**⚠️ Important: Backup your keystore file securely! If lost, you cannot update your app.**

### Step 2: Configure Signing

**Edit `android/gradle.properties`:**
```properties
MYAPP_UPLOAD_STORE_FILE=warehouse-release-key.keystore
MYAPP_UPLOAD_KEY_ALIAS=warehouse-key-alias
MYAPP_UPLOAD_STORE_PASSWORD=your_keystore_password
MYAPP_UPLOAD_KEY_PASSWORD=your_key_password
```

**⚠️ Never commit `gradle.properties` with passwords to git!**

### Step 3: Build Release APK

```bash
# Clean previous builds
cd android
./gradlew clean

# Build release APK
./gradlew assembleRelease

cd ..
```

**Output Location:**
```
android/app/build/outputs/apk/release/app-release.apk
```

### Step 4: Test the APK

**Install on connected device:**
```bash
adb install android/app/build/outputs/apk/release/app-release.apk
```

**Or use npm script:**
```bash
npm run install:android
```

### Step 5: Build AAB for Google Play

```bash
cd android
./gradlew bundleRelease
cd ..
```

**Output Location:**
```
android/app/build/outputs/bundle/release/app-release.aab
```

### Step 6: Publish to Google Play

1. **Create Google Play Developer Account:**
   - Go to [Google Play Console](https://play.google.com/console)
   - Pay $25 one-time registration fee
   - Complete account setup

2. **Create New App:**
   - Click "Create app"
   - Fill in app details
   - Select categories and tags

3. **Upload AAB:**
   - Production → Create new release
   - Upload `app-release.aab`
   - Fill in release notes
   - Review and rollout

4. **Internal Testing (Recommended First):**
   - Testing → Internal testing
   - Create release
   - Add test users
   - Get feedback before production

## iOS Deployment

### Step 1: Configure Xcode Project

**Open workspace:**
```bash
open ios/WarehouseApp.xcworkspace
```

**In Xcode:**
1. Select project in navigator
2. Select "WarehouseApp" target
3. General tab:
   - Update Bundle Identifier (e.g., `com.yourcompany.warehouseapp`)
   - Update Version and Build numbers

### Step 2: Configure Code Signing

**Automatic Signing (Recommended):**
1. Signing & Capabilities tab
2. Check "Automatically manage signing"
3. Select your Team from dropdown
4. Xcode will handle provisioning profiles

**Manual Signing (Advanced):**
1. Create App ID in Apple Developer Portal
2. Create Provisioning Profiles
3. Download and install profiles
4. Select profiles in Xcode

### Step 3: Build Archive

**Via Xcode:**
1. Select "Any iOS Device (arm64)" as destination
2. Product → Clean Build Folder (⇧⌘K)
3. Product → Archive (⌘B, then Archive)
4. Wait for archive to complete

**Via Command Line:**
```bash
xcodebuild -workspace ios/WarehouseApp.xcworkspace \
  -scheme WarehouseApp \
  -configuration Release \
  -archivePath ios/build/WarehouseApp.xcarchive \
  archive
```

### Step 4: Validate Archive

1. Window → Organizer (⌥⌘⇧O)
2. Select your archive
3. Click "Validate App"
4. Follow validation wizard
5. Fix any issues reported

### Step 5: Distribute to TestFlight

**Via Xcode:**
1. Organizer → Select archive
2. Click "Distribute App"
3. Choose "TestFlight & App Store"
4. Follow upload wizard
5. Wait for processing (~5-10 minutes)

**Via Command Line:**
```bash
xcodebuild -exportArchive \
  -archivePath ios/build/WarehouseApp.xcarchive \
  -exportPath ios/build \
  -exportOptionsPlist ios/ExportOptions.plist
```

### Step 6: TestFlight Testing

1. **Add Internal Testers:**
   - App Store Connect → TestFlight
   - Add up to 100 internal testers
   - They receive email invitation

2. **External Testing (Optional):**
   - Add up to 10,000 external testers
   - Requires Apple review (~24-48 hours)

3. **Collect Feedback:**
   - Monitor crash reports
   - Read tester feedback
   - Fix issues before App Store release

### Step 7: Submit to App Store

1. **Prepare App Store Listing:**
   - Screenshots (multiple sizes required)
   - App description
   - Keywords
   - Support URL
   - Privacy policy URL

2. **Submit for Review:**
   - App Store Connect → My Apps
   - Select your app
   - Add version
   - Select build from TestFlight
   - Fill in "What's New"
   - Submit for review

3. **Review Process:**
   - Usually 24-48 hours
   - May be rejected for various reasons
   - Address feedback and resubmit

4. **Release:**
   - Manual release or automatic after approval
   - App appears in App Store
   - Monitor reviews and ratings

## Version Management

### Versioning Strategy

Use Semantic Versioning (semver): `MAJOR.MINOR.PATCH`

**Example:** `1.2.3`
- `1` = Major version (breaking changes)
- `2` = Minor version (new features)
- `3` = Patch version (bug fixes)

### Update Version Numbers

**Android:**
```gradle
// android/app/build.gradle
defaultConfig {
    versionCode 2  // Increment for each release
    versionName "1.0.1"  // Semantic version
}
```

**iOS:**
```
1. Xcode → General tab
2. Version: 1.0.1 (CFBundleShortVersionString)
3. Build: 2 (CFBundleVersion)
```

## CI/CD Integration

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Build and Deploy

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  android:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18

      - name: Install dependencies
        run: npm install

      - name: Build Android APK
        run: |
          cd android
          ./gradlew assembleRelease

      - name: Upload APK
        uses: actions/upload-artifact@v3
        with:
          name: app-release.apk
          path: android/app/build/outputs/apk/release/app-release.apk

  ios:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18

      - name: Install dependencies
        run: |
          npm install
          cd ios && pod install

      - name: Build iOS
        run: |
          xcodebuild -workspace ios/WarehouseApp.xcworkspace \
            -scheme WarehouseApp \
            -configuration Release \
            archive
```

### Fastlane Integration (Advanced)

**Install Fastlane:**
```bash
sudo gem install fastlane
```

**Initialize:**
```bash
cd ios
fastlane init

cd ../android
fastlane init
```

**Example Fastfile (iOS):**
```ruby
default_platform(:ios)

platform :ios do
  desc "Build and upload to TestFlight"
  lane :beta do
    increment_build_number
    build_app(workspace: "WarehouseApp.xcworkspace", scheme: "WarehouseApp")
    upload_to_testflight
  end
end
```

**Run:**
```bash
cd ios
fastlane beta
```

## Troubleshooting

### Android Build Errors

**Gradle daemon issues:**
```bash
cd android
./gradlew --stop
./gradlew clean
cd ..
```

**OutOfMemoryError:**
Edit `android/gradle.properties`:
```properties
org.gradle.jvmargs=-Xmx4096m -XX:MaxPermSize=1024m
```

**Duplicate classes:**
```bash
cd android
./gradlew dependencies
# Look for duplicate dependencies and resolve
```

### iOS Build Errors

**Code signing errors:**
1. Delete derived data: `rm -rf ~/Library/Developer/Xcode/DerivedData`
2. Clean build folder in Xcode: ⇧⌘K
3. Revoke and regenerate certificates

**Pod install fails:**
```bash
cd ios
pod deintegrate
pod cache clean --all
rm Podfile.lock
pod install
cd ..
```

**Architecture mismatch:**
Build Settings → Excluded Architectures → Add `arm64` for simulator

### Common Runtime Issues

**Camera not working:**
- iOS: Check Info.plist permissions
- Android: Check AndroidManifest.xml permissions
- Grant permissions in device Settings

**API calls failing:**
- Check network connectivity
- Verify API keys in config
- Check CORS settings for web APIs

**App crashes on startup:**
- Check Metro bundler is running
- Clear Metro cache: `npm start -- --reset-cache`
- Rebuild app completely

## Best Practices

### Security
- ✅ Never commit `.env` files
- ✅ Use environment variables for secrets
- ✅ Rotate API keys regularly
- ✅ Enable ProGuard/R8 for Android
- ✅ Enable bitcode for iOS

### Performance
- ✅ Optimize images before bundling
- ✅ Use Hermes engine (already enabled)
- ✅ Enable code splitting
- ✅ Monitor app size (<100MB recommended)

### Testing
- ✅ Test on multiple devices
- ✅ Test on different OS versions
- ✅ Use TestFlight/Internal Testing first
- ✅ Collect crash reports
- ✅ Monitor user feedback

### Monitoring
- ✅ Integrate Sentry or Bugsnag for crash reporting
- ✅ Use Firebase Analytics
- ✅ Monitor API usage and costs
- ✅ Track user engagement metrics

## Useful Commands

```bash
# Check React Native setup
npx react-native doctor

# List connected devices
adb devices                    # Android
xcrun xctrace list devices     # iOS

# Clean everything
npm start -- --reset-cache
cd android && ./gradlew clean && cd ..
cd ios && xcodebuild clean && cd ..

# Check bundle size
npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output test.bundle
ls -lh test.bundle
rm test.bundle
```

## Support Resources

- [React Native Docs](https://reactnative.dev/)
- [Android Developer Guide](https://developer.android.com/)
- [Apple Developer Documentation](https://developer.apple.com/)
- [Fastlane Docs](https://docs.fastlane.tools/)
- [GitHub Actions](https://docs.github.com/en/actions)

## Checklist Before Release

- [ ] All features tested on real devices
- [ ] API keys configured correctly
- [ ] Camera permissions working
- [ ] Google Sheets integration tested
- [ ] Box.com uploads working
- [ ] PDF generation functional
- [ ] No console errors or warnings
- [ ] App icon and splash screen set
- [ ] Version numbers updated
- [ ] Release notes written
- [ ] Privacy policy and terms updated
- [ ] App Store/Play Store screenshots ready
- [ ] Crash reporting configured
- [ ] Analytics integrated
- [ ] Beta testing completed
- [ ] All feedback addressed

---

**Last Updated:** 2024
**Version:** 1.0.0
