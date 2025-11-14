import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { Camera } from 'react-native-vision-camera';
import AppNavigator from './src/navigation/AppNavigator';
import { ToastProvider } from './src/components/ToastProvider';

const App = () => {
  useEffect(() => {
    requestCameraPermission();
  }, []);

  const requestCameraPermission = async () => {
    const cameraPermission = await Camera.requestCameraPermission();
    if (cameraPermission === 'denied') {
      console.error('Camera permission denied');
    }
  };

  return (
    <ToastProvider>
      <StatusBar barStyle="light-content" backgroundColor="#007AFF" />
      <AppNavigator />
    </ToastProvider>
  );
};

export default App;
