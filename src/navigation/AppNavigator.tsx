import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import EnhancedHomeScreen from '../screens/EnhancedHomeScreen';
import ContainerFormScreen from '../screens/ContainerFormScreen';
import CameraScreen from '../screens/CameraScreen';
import ReviewScreen from '../screens/ReviewScreen';
import ContainerHistoryScreen from '../screens/ContainerHistoryScreen';
import { ContainerData } from '../types';
import { Colors } from '../constants/theme';

export type RootStackParamList = {
  Home: undefined;
  ContainerForm: { containerNumber: string };
  Camera: { containerData: ContainerData };
  Review: { containerData: ContainerData };
  ContainerHistory: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: Colors.primary
          },
          headerTintColor: Colors.white,
          headerTitleStyle: {
            fontWeight: 'bold'
          }
        }}
      >
        <Stack.Screen
          name="Home"
          component={EnhancedHomeScreen}
          options={{ title: 'Warehouse App' }}
        />
        <Stack.Screen
          name="ContainerForm"
          component={ContainerFormScreen}
          options={{ title: 'Container Details' }}
        />
        <Stack.Screen
          name="Camera"
          component={CameraScreen}
          options={{
            title: 'Capture Images',
            headerShown: false
          }}
        />
        <Stack.Screen
          name="Review"
          component={ReviewScreen}
          options={{ title: 'Review & Submit' }}
        />
        <Stack.Screen
          name="ContainerHistory"
          component={ContainerHistoryScreen}
          options={{ title: 'Container History' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
