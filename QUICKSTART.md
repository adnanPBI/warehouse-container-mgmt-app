# Quick Start Guide

Get the Warehouse Container Management App up and running in minutes!

## 🚀 Fast Setup (5 minutes)

### 1. Install Dependencies

```bash
# Install Node.js dependencies
npm install

# iOS only (macOS required)
cd ios && pod install && cd ..
```

### 2. Configure API Keys

**Copy environment template:**
```bash
cp .env.example .env
```

**Edit `.env` file with your credentials:**
```env
GOOGLE_API_KEY=your_key_here
SPREADSHEET_ID=your_spreadsheet_id_here
BOX_CLIENT_ID=your_box_client_id
BOX_CLIENT_SECRET=your_box_secret
BOX_ACCESS_TOKEN=your_box_token
BOX_FOLDER_ID=your_folder_id
ADMIN_EMAIL=admin@yourcompany.com
```

**Also update `src/config/config.ts` with the same values.**

### 3. Run the App

**Option A: iOS (macOS only)**
```bash
npm start          # Terminal 1
npm run ios        # Terminal 2
```

**Option B: Android**
```bash
npm start          # Terminal 1
npm run android    # Terminal 2
```

## 📱 Testing Without API Setup

To test the app without setting up APIs:

1. **Comment out API calls** in services:
   - `src/services/GoogleSheetsService.ts`
   - `src/services/BoxService.ts`

2. **Use mock data** instead:
   ```typescript
   // In GoogleSheetsService.ts
   async getRows(): Promise<any[]> {
     return []; // Mock empty data
   }
   ```

3. **Run the app** and test UI/UX

## 🎯 Common Commands

```bash
# Development
npm start                  # Start Metro bundler
npm run ios                # Run on iOS
npm run android            # Run on Android

# Building
npm run build:android      # Build Android APK
npm run build:android:bundle  # Build Android AAB

# Cleaning
npm start -- --reset-cache # Reset Metro cache
cd android && ./gradlew clean && cd ..  # Clean Android
cd ios && xcodebuild clean && cd ..     # Clean iOS

# Testing
npm test                   # Run tests
npm run lint               # Run linter
```

## 📦 Project Structure

```
warehouse-container-mgmt-app/
├── src/
│   ├── config/          # API configuration
│   ├── types/           # TypeScript types
│   ├── services/        # API services (Google Sheets, Box, PDF)
│   ├── screens/         # UI screens (Home, Form, Camera, Review)
│   └── navigation/      # Navigation setup
├── android/             # Android native code
├── ios/                 # iOS native code
├── App.tsx              # Root component
└── package.json         # Dependencies
```

## 🔑 API Setup Quick Links

### Google Sheets API
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create project → Enable Google Sheets API
3. Create credentials (API Key or Service Account)
4. Copy API key to `.env`

### Box.com API
1. Go to [Box Developers](https://developers.box.com/)
2. Create app → Choose "Custom App" with OAuth 2.0
3. Get Client ID, Secret, and Access Token
4. Create a folder for uploads, note folder ID
5. Copy credentials to `.env`

### Spreadsheet Setup
Create Google Sheet with columns:
```
A: Container #
B: Transaction Type
C: Piece Count
D: Door #
E: Materials
F: Discrepancies
G: Date
H: Status
I: Box Link
```

Share spreadsheet with service account email or make it public.

## 🐛 Quick Troubleshooting

### Metro bundler won't start
```bash
npx react-native start --reset-cache
```

### Android build fails
```bash
cd android
./gradlew clean
./gradlew --stop
cd ..
```

### iOS build fails
```bash
cd ios
pod deintegrate
pod cache clean --all
pod install
cd ..
```

### Camera not working
- **iOS:** Check `ios/WarehouseApp/Info.plist` has camera permissions
- **Android:** Check `android/app/src/main/AndroidManifest.xml` has camera permissions
- Grant permissions in device Settings

### App crashes on launch
1. Check Metro bundler is running
2. Try `npm start -- --reset-cache`
3. Rebuild the app completely
4. Check console for error messages

## 📱 Device/Emulator Setup

### iOS Simulator
```bash
# List available simulators
xcrun simctl list devices

# Run on specific simulator
npx react-native run-ios --simulator="iPhone 15 Pro"
```

### Android Emulator
```bash
# Start Android emulator from Android Studio
# Or via command line:
emulator -avd Pixel_6_API_33

# In another terminal:
npm run android
```

### Physical Devices

**iOS:**
1. Connect iPhone via USB
2. Trust computer on iPhone
3. Select device in Xcode
4. `npm run ios --device`

**Android:**
1. Enable Developer Options on Android device
2. Enable USB Debugging
3. Connect via USB
4. Run `adb devices` to verify
5. `npm run android`

## 🎨 Customization Quick Tips

### Change App Name
- **iOS:** `ios/WarehouseApp/Info.plist` → `CFBundleDisplayName`
- **Android:** `android/app/src/main/res/values/strings.xml` → `<string name="app_name">`

### Change App Icon
- **iOS:** Replace images in `ios/WarehouseApp/Images.xcassets/AppIcon.appiconset/`
- **Android:** Replace images in `android/app/src/main/res/mipmap-*/ic_launcher.png`

### Change Colors
Edit colors in screen files:
- Primary: `#007AFF` (blue)
- Success: `#34C759` (green)
- Danger: `#ff3b30` (red)
- Background: `#f5f5f5` (light gray)

## 📚 Next Steps

1. ✅ Got the app running? Great!
2. 📖 Read [README.md](README.md) for full documentation
3. 🚀 See [DEPLOYMENT.md](DEPLOYMENT.md) for building releases
4. 🔧 Customize the app for your warehouse needs
5. 📱 Test on real devices
6. 🎉 Deploy to production!

## 💬 Need Help?

- Check [README.md](README.md) for detailed docs
- See [DEPLOYMENT.md](DEPLOYMENT.md) for build instructions
- Review error messages in Metro console
- Search React Native docs: https://reactnative.dev/
- Create an issue in the repository

## 🎯 Feature Checklist

Test these features to ensure everything works:

- [ ] Home screen loads
- [ ] Can enter container number
- [ ] Form accepts all inputs
- [ ] Door number updates (check console log)
- [ ] Camera opens and takes photos
- [ ] Can rotate and delete images
- [ ] Review screen shows all data
- [ ] Submit button works (may error without API setup)

---

**Happy Coding!** 🚀
