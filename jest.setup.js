import 'react-native-gesture-handler/jestSetup';

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  Reanimated.default.call = () => {};
  return Reanimated;
});

// Mock react-native-vision-camera
jest.mock('react-native-vision-camera', () => {
  const React = require('react');
  const Camera = React.forwardRef(({ children }, ref) => {
    return React.createElement('Camera', {}, children);
  });
  Camera.requestCameraPermission = jest.fn().mockResolvedValue('authorized');

  return {
    Camera: Camera,
    useCameraDevices: jest.fn().mockReturnValue({ back: { id: 'back' } }),
  };
});

// Mock expo-image-manipulator
jest.mock('expo-image-manipulator', () => ({
  manipulateAsync: jest.fn().mockResolvedValue({ uri: 'mock-uri', width: 100, height: 100 }),
  SaveFormat: { JPEG: 'jpeg', PNG: 'png' },
}));

// Mock react-native-pdf-lib
jest.mock('react-native-pdf-lib', () => ({
  PDFDocument: {
    create: jest.fn().mockReturnValue({
      addPages: jest.fn().mockReturnThis(),
      write: jest.fn().mockResolvedValue('mock-pdf-path'),
    }),
  },
}));

// Mock react-native-fs
jest.mock('react-native-fs', () => ({
  writeFile: jest.fn().mockResolvedValue(true),
  readFile: jest.fn().mockResolvedValue('mock-content'),
  DocumentDirectoryPath: 'mock-dir',
  CachesDirectoryPath: 'mock-cache-dir',
}));

// Mock react-native-safe-area-context
jest.mock('react-native-safe-area-context', () => {
  const inset = { top: 0, right: 0, bottom: 0, left: 0 };
  const frame = { x: 0, y: 0, width: 390, height: 844 };
  return {
    SafeAreaProvider: jest.fn(({ children }) => children),
    SafeAreaConsumer: jest.fn(({ children }) => children(inset)),
    SafeAreaView: jest.fn(({ children }) => children),
    useSafeAreaInsets: jest.fn(() => inset),
    useSafeAreaFrame: jest.fn(() => frame),
    SafeAreaContext: {
      Consumer: jest.fn(({ children }) => children(inset)),
      Provider: jest.fn(({ children }) => children),
    },
    initialWindowMetrics: {
      frame,
      insets: inset,
    },
  };
});

// Mock async storage
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(),
  getItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}));

// Mock react-native-picker-select
jest.mock('react-native-picker-select', () => 'RNPickerSelect');

// Mock axios
jest.mock('axios', () => ({
  post: jest.fn(),
  get: jest.fn(),
}));

// Mock react-native-uuid
jest.mock('react-native-uuid', () => ({
  v4: jest.fn(() => 'test-uuid'),
}));

// Mock @react-navigation/stack
jest.mock('@react-navigation/stack', () => {
  const React = require('react');
  return {
    createStackNavigator: jest.fn(() => ({
      Navigator: jest.fn(({ children }) => React.createElement(React.Fragment, null, children)),
      Screen: jest.fn(({ children }) => React.createElement(React.Fragment, null, children)),
    })),
  };
});

// Mock @react-navigation/native
jest.mock('@react-navigation/native', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  return {
    ...actualNav,
    NavigationContainer: ({ children }) => children,
  };
});
