import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useFocusEffect } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/AppNavigator';
import GoogleSheetsService from '../services/GoogleSheetsService';
import StorageService from '../services/StorageService';
import { useToast } from '../components/ToastProvider';
import { validateContainerNumber } from '../utils/validation';
import { Colors, Spacing, FontSizes, BorderRadius, Shadows } from '../constants/theme';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

const EnhancedHomeScreen: React.FC<Props> = ({ navigation }) => {
  const [containerNumber, setContainerNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    withDiscrepancies: 0,
  });
  const [error, setError] = useState('');
  const { showSuccess, showError, showWarning } = useToast();

  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  useFocusEffect(
    useCallback(() => {
      loadStatistics();
    }, [])
  );

  const loadStatistics = async () => {
    try {
      const statistics = await StorageService.getStatistics();
      setStats({
        total: statistics.total,
        completed: statistics.completed,
        withDiscrepancies: statistics.withDiscrepancies,
      });
    } catch (error) {
      console.error('Error loading statistics:', error);
    }
  };

  const handleTextChange = (text: string) => {
    setContainerNumber(text.toUpperCase());
    setError('');
  };

  const handleStart = async () => {
    // Validate container number
    const validation = validateContainerNumber(containerNumber);
    if (!validation.isValid) {
      setError(validation.error || '');
      showError(validation.error || 'Invalid container number');
      return;
    }

    setLoading(true);
    try {
      // Check if container already exists
      const existingRow = await GoogleSheetsService.findRowByContainerNumber(containerNumber);

      if (existingRow !== -1) {
        showWarning('Container exists in system');
        // Navigate anyway with a warning
        setTimeout(() => {
          navigation.navigate('ContainerForm', { containerNumber });
        }, 500);
      } else {
        showSuccess('Starting container processing');
        navigation.navigate('ContainerForm', { containerNumber });
      }
    } catch (error) {
      console.error('Error checking container:', error);
      showWarning('Could not verify container, continuing offline');
      navigation.navigate('ContainerForm', { containerNumber });
    } finally {
      setLoading(false);
    }
  };

  const handleViewHistory = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start(() => {
      navigation.navigate('ContainerHistory');
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Warehouse Container Management</Text>
          <Text style={styles.subtitle}>Enter container number to begin processing</Text>
        </View>

        {/* Statistics Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total Containers</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: Colors.success }]}>{stats.completed}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: Colors.warning }]}>{stats.withDiscrepancies}</Text>
            <Text style={styles.statLabel}>With Issues</Text>
          </View>
        </View>

        {/* Container Number Input */}
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Container Number</Text>
          <TextInput
            style={[styles.input, error && styles.inputError]}
            placeholder="Enter Container #"
            value={containerNumber}
            onChangeText={handleTextChange}
            autoCapitalize="characters"
            autoCorrect={false}
            placeholderTextColor={Colors.textLight}
            editable={!loading}
          />
          {error && <Text style={styles.errorText}>{error}</Text>}
        </View>

        {/* Start Button */}
        <TouchableOpacity
          style={[styles.startButton, loading && styles.buttonDisabled]}
          onPress={handleStart}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color={Colors.white} size="small" />
          ) : (
            <>
              <Text style={styles.buttonText}>Start Processing</Text>
              <Text style={styles.buttonIcon}>→</Text>
            </>
          )}
        </TouchableOpacity>

        {/* History Button */}
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <TouchableOpacity
            style={styles.historyButton}
            onPress={handleViewHistory}
            activeOpacity={0.8}
          >
            <Text style={styles.historyButtonIcon}>📋</Text>
            <Text style={styles.historyButtonText}>View Container History</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Quick Tips */}
        <View style={styles.tipsContainer}>
          <Text style={styles.tipsTitle}>Quick Tips:</Text>
          <Text style={styles.tipText}>• Container numbers are case-insensitive</Text>
          <Text style={styles.tipText}>• All fields can be filled during loading/unloading</Text>
          <Text style={styles.tipText}>• Take multiple photos for documentation</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    padding: Spacing.xl,
    justifyContent: 'center',
  },
  header: {
    marginBottom: Spacing.xxxl,
  },
  title: {
    fontSize: FontSizes.massive,
    fontWeight: 'bold',
    marginBottom: Spacing.md,
    textAlign: 'center',
    color: Colors.text,
  },
  subtitle: {
    fontSize: FontSizes.lg,
    marginBottom: Spacing.xl,
    textAlign: 'center',
    color: Colors.textSecondary,
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: Spacing.xxxl,
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    ...Shadows.sm,
  },
  statValue: {
    fontSize: FontSizes.xxxl,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  statLabel: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: Spacing.xl,
  },
  inputLabel: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  input: {
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    fontSize: FontSizes.xl,
    borderWidth: 2,
    borderColor: Colors.border,
    color: Colors.text,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  errorText: {
    color: Colors.danger,
    fontSize: FontSizes.sm,
    marginTop: Spacing.xs,
    marginLeft: Spacing.sm,
  },
  startButton: {
    backgroundColor: Colors.primary,
    padding: Spacing.xl,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    ...Shadows.md,
  },
  buttonDisabled: {
    backgroundColor: Colors.lightGray,
  },
  buttonText: {
    color: Colors.white,
    fontSize: FontSizes.xl,
    fontWeight: '600',
    marginRight: Spacing.sm,
  },
  buttonIcon: {
    color: Colors.white,
    fontSize: FontSizes.xl,
    fontWeight: 'bold',
  },
  historyButton: {
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.primary,
    marginBottom: Spacing.xl,
    ...Shadows.sm,
  },
  historyButtonIcon: {
    fontSize: FontSizes.xxl,
    marginRight: Spacing.sm,
  },
  historyButtonText: {
    color: Colors.primary,
    fontSize: FontSizes.lg,
    fontWeight: '600',
  },
  tipsContainer: {
    backgroundColor: Colors.primaryLight,
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  tipsTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  tipText: {
    fontSize: FontSizes.md,
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
});

export default EnhancedHomeScreen;
