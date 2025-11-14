# Warehouse Container Management App

A production-ready React Native application for warehouse staff to manage container loading/unloading with real-time Google Sheets integration and Box.com cloud storage.

## 📱 Features

✅ **In-App Camera** - Capture container images without leaving the app
✅ **Container Data Entry** - Comprehensive forms for all required data
✅ **Real-Time Updates** - Door number syncs to Google Sheets as you type
✅ **Image Management** - Rotate, delete, and reorder captured images
✅ **PDF Generation** - Automatic stripping/loading reports
✅ **Cloud Storage** - Box.com integration with shareable links
✅ **Discrepancy Alerts** - Admin notifications for flagged containers
✅ **Cross-Platform** - Runs on both iOS and Android

## 🏗️ Tech Stack

- **React Native 0.73** - Cross-platform mobile framework
- **TypeScript** - Type safety and better developer experience
- **React Navigation** - Screen navigation and routing
- **react-native-vision-camera** - High-performance camera
- **Google Sheets API v4** - Spreadsheet integration
- **Box.com API** - Cloud storage and file sharing
- **react-native-pdf-lib** - PDF document generation
- **Axios** - HTTP client for API requests

## 📋 Requirements

### Data Inputs
- Container Number
- Transaction Type (Import, Export, Delivery)
- Door Number (syncs to Google Sheets in real-time)
- Piece Count (with quantity and package type)
- Materials Supplied (Pallets, Shrink Wrap, Air Bags, Dunnage)
- Discrepancies (text input for staff notes)
- Container Images (unlimited photos via in-app camera)

### App Flow
1. Enter container number on home screen
2. Fill in container details and transaction information
3. Capture images using in-app camera
4. Review all data before submission
5. Generate PDF report and upload to Box.com
6. Mark container as finished in Google Sheets
7. Send admin notification if discrepancies exist

## 🚀 Getting Started

### Prerequisites

**For Both Platforms:**
- Node.js >= 18
- npm or yarn
- Git

**For iOS Development (macOS only):**
- Xcode 14+
- CocoaPods
- iOS Simulator or physical iPhone

**For Android Development:**
- Android Studio
- Android SDK (API 33+)
- Android Emulator or physical device

### Installation

1. **Clone the repository:**
```bash
git clone <repository-url>
cd warehouse-container-mgmt-app
```

2. **Install dependencies:**
```bash
npm install
```

3. **Install iOS dependencies (macOS only):**
```bash
cd ios
pod install
cd ..
```

4. **Configure environment variables:**

Create a `.env` file in the root directory (copy from `.env.example`):
```env
GOOGLE_API_KEY=your_google_api_key_here
SPREADSHEET_ID=your_spreadsheet_id_here
BOX_CLIENT_ID=your_box_client_id_here
BOX_CLIENT_SECRET=your_box_client_secret_here
BOX_ACCESS_TOKEN=your_box_access_token_here
BOX_FOLDER_ID=your_box_folder_id_here
ADMIN_EMAIL=admin@yourcompany.com
```

Also update `src/config/config.ts` with your API credentials.

### Running the App

**Start Metro Bundler:**
```bash
npm start
```

**Run on iOS:**
```bash
npm run ios
```

**Run on Android:**
```bash
npm run android
```

## 🔧 Configuration

### Google Sheets Setup

1. **Enable Google Sheets API:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing
   - Enable Google Sheets API
   - Create API key or service account credentials

2. **Spreadsheet Structure:**
   Create a spreadsheet with these columns:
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

3. **Share the spreadsheet:**
   - If using service account, share with service account email
   - If using API key, set spreadsheet to public or restricted sharing

### Box.com Setup

1. **Create Box App:**
   - Go to [Box Developers](https://developers.box.com/)
   - Create new app (choose "Custom App" → "OAuth 2.0")
   - Note Client ID and Client Secret

2. **Get Access Token:**
   - Use OAuth 2.0 flow to generate access token
   - Or use JWT authentication for server-to-server

3. **Create Upload Folder:**
   - Create a folder in Box for container files
   - Note the folder ID from the URL

### Camera Permissions

**iOS:** Already configured in `ios/WarehouseApp/Info.plist`
```xml
<key>NSCameraUsageDescription</key>
<string>We need camera access to capture container photos.</string>
```

**Android:** Already configured in `android/app/src/main/AndroidManifest.xml`
```xml
<uses-permission android:name="android.permission.CAMERA" />
```

## 📦 Building for Production

### Android APK

1. **Generate signing key:**
```bash
cd android/app
keytool -genkeypair -v -storetype PKCS12 \
  -keystore warehouse-release-key.keystore \
  -alias warehouse-key-alias \
  -keyalg RSA -keysize 2048 -validity 10000
```

2. **Configure signing:**
Edit `android/gradle.properties`:
```properties
MYAPP_UPLOAD_STORE_FILE=warehouse-release-key.keystore
MYAPP_UPLOAD_KEY_ALIAS=warehouse-key-alias
MYAPP_UPLOAD_STORE_PASSWORD=your_password
MYAPP_UPLOAD_KEY_PASSWORD=your_password
```

3. **Build APK:**
```bash
npm run build:android
```

Output: `android/app/build/outputs/apk/release/app-release.apk`

4. **Install on device:**
```bash
npm run install:android
```

### Android AAB (Google Play)

```bash
npm run build:android:bundle
```

Output: `android/app/build/outputs/bundle/release/app-release.aab`

### iOS IPA

1. **Open in Xcode:**
```bash
open ios/WarehouseApp.xcworkspace
```

2. **Configure signing:**
   - Select project → Target → Signing & Capabilities
   - Choose your team and provisioning profile

3. **Archive the app:**
   - Product → Archive
   - Wait for build to complete

4. **Distribute:**
   - Window → Organizer
   - Select archive → Distribute App
   - Choose distribution method (App Store, Ad Hoc, Enterprise)

## 🧪 Testing

### Run on iOS Simulator
```bash
npx react-native run-ios --simulator="iPhone 15 Pro"
```

### Run on Android Emulator
```bash
# List available devices
adb devices

# Run on specific device
npx react-native run-android --deviceId=<device-id>
```

### Clean Build
```bash
# Android
cd android && ./gradlew clean && cd ..

# iOS
cd ios && xcodebuild clean && cd ..
```

## 📂 Project Structure

```
warehouse-container-mgmt-app/
├── android/                    # Android native code
├── ios/                        # iOS native code
├── src/
│   ├── config/
│   │   └── config.ts          # API keys and configuration
│   ├── types/
│   │   └── index.ts           # TypeScript type definitions
│   ├── services/
│   │   ├── GoogleSheetsService.ts
│   │   ├── BoxService.ts
│   │   ├── PDFService.ts
│   │   └── NotificationService.ts
│   ├── screens/
│   │   ├── HomeScreen.tsx
│   │   ├── ContainerFormScreen.tsx
│   │   ├── CameraScreen.tsx
│   │   └── ReviewScreen.tsx
│   └── navigation/
│       └── AppNavigator.tsx
├── .env                        # Environment variables (not in git)
├── .env.example                # Environment template
├── App.tsx                     # Root component
├── package.json                # Dependencies
└── README.md                   # This file
```

## 🔒 Security

- ⚠️ **Never commit `.env` file or API keys to git**
- ⚠️ **Keep your keystore file secure and backed up**
- ⚠️ **Rotate Box.com access tokens regularly**
- ⚠️ **Use service accounts for Google Sheets in production**

## 🐛 Troubleshooting

### Camera not working

**iOS:**
- Check Info.plist has camera permissions
- Rebuild app: `npm run ios`
- Check device Settings → Privacy → Camera

**Android:**
- Check AndroidManifest.xml has camera permissions
- Grant permissions in device Settings → Apps → Warehouse App
- Rebuild: `npm run android`

### Metro bundler issues
```bash
npm start -- --reset-cache
```

### Build failures

**iOS:**
```bash
cd ios
pod deintegrate
pod cache clean --all
pod install
cd ..
```

**Android:**
```bash
cd android
./gradlew clean
./gradlew --stop
cd ..
```

### Google Sheets API errors
- Verify API key is correct
- Check spreadsheet sharing permissions
- Ensure spreadsheet ID is correct
- Check API quotas in Google Cloud Console

### Box.com upload failures
- Verify access token is valid (not expired)
- Check folder ID exists and is accessible
- Verify network connectivity
- Check Box API status page

## 📚 Additional Documentation

- [React Native Docs](https://reactnative.dev/)
- [Google Sheets API](https://developers.google.com/sheets/api)
- [Box Developer Docs](https://developer.box.com/)
- [React Navigation](https://reactnavigation.org/)

## 📝 License

See [LICENSE](LICENSE) file for details.

## 👥 Support

For issues or questions:
- Create an issue in the repository
- Contact: admin@yourcompany.com

## 🎯 Roadmap

- [ ] Offline mode with data sync
- [ ] Barcode scanning for container numbers
- [ ] Multi-language support
- [ ] Analytics dashboard
- [ ] Export to Excel
- [ ] Push notifications
- [ ] Dark mode support
