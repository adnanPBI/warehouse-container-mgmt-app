import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import GoogleSheetsService from '../services/GoogleSheetsService';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const [containerNumber, setContainerNumber] = useState('');
  const [loading, setLoading] = useState(false);

  const handleStart = async () => {
    if (!containerNumber.trim()) {
      Alert.alert('Error', 'Please enter a container number');
      return;
    }

    setLoading(true);
    try {
      // Check if container already exists
      const existingRow = await GoogleSheetsService.findRowByContainerNumber(containerNumber);

      if (existingRow !== -1) {
        Alert.alert(
          'Container Exists',
          'This container is already in the system. Continue with it?',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Continue',
              onPress: () => navigation.navigate('ContainerForm', { containerNumber })
            }
          ]
        );
      } else {
        navigation.navigate('ContainerForm', { containerNumber });
      }
    } catch (error) {
      console.error('Error checking container:', error);
      // Continue anyway
      navigation.navigate('ContainerForm', { containerNumber });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Warehouse Container Management</Text>
      <Text style={styles.subtitle}>Enter container number to begin</Text>

      <TextInput
        style={styles.input}
        placeholder="Container #"
        value={containerNumber}
        onChangeText={setContainerNumber}
        autoCapitalize="characters"
        autoCorrect={false}
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleStart}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Start Container Processing</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center'
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
    color: '#333'
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 30,
    textAlign: 'center',
    color: '#666'
  },
  input: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    fontSize: 18,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 20
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 18,
    borderRadius: 8,
    alignItems: 'center'
  },
  buttonDisabled: {
    backgroundColor: '#ccc'
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600'
  }
});

export default HomeScreen;
