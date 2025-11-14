import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/AppNavigator';
import PDFService from '../services/PDFService';
import BoxService from '../services/BoxService';
import GoogleSheetsService from '../services/GoogleSheetsService';
import NotificationService from '../services/NotificationService';

type ReviewScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Review'>;
type ReviewScreenRouteProp = RouteProp<RootStackParamList, 'Review'>;

interface Props {
  navigation: ReviewScreenNavigationProp;
  route: ReviewScreenRouteProp;
}

const ReviewScreen: React.FC<Props> = ({ navigation, route }) => {
  const { containerData } = route.params;
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    try {
      setSubmitting(true);

      // 1. Generate PDF
      Alert.alert('Processing', 'Generating PDF report...');
      const imagePaths = containerData.images.map(img => img.uri);
      const pdfPath = await PDFService.generateReport(containerData, imagePaths);

      // 2. Upload to Box.com
      Alert.alert('Processing', 'Uploading files to Box.com...');
      const boxShareableLink = await BoxService.uploadContainerFiles(
        containerData.containerNumber,
        imagePaths,
        pdfPath
      );

      // 3. Update Google Sheets
      Alert.alert('Processing', 'Updating Google Sheets...');
      const finalContainerData = {
        ...containerData,
        boxShareableLink,
        finishedAt: new Date().toISOString()
      };

      await GoogleSheetsService.markContainerFinished(
        containerData.containerNumber,
        finalContainerData
      );

      // 4. Send discrepancy notification if needed
      if (containerData.discrepancies) {
        await NotificationService.notifyDiscrepancy(finalContainerData);
      }

      Alert.alert(
        'Success',
        'Container processing completed successfully!',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('Home')
          }
        ]
      );
    } catch (error) {
      console.error('Error submitting:', error);
      Alert.alert(
        'Error',
        'Failed to complete submission. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Review & Submit</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Container Details</Text>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Container #:</Text>
          <Text style={styles.detailValue}>{containerData.containerNumber}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Type:</Text>
          <Text style={styles.detailValue}>{containerData.transactionType}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Door #:</Text>
          <Text style={styles.detailValue}>{containerData.doorNumber}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Piece Count</Text>
        {containerData.pieceCount.map((pc, index) => (
          <Text key={index} style={styles.detailValue}>
            • {pc.quantity} {pc.type}
          </Text>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Materials Supplied</Text>
        {containerData.materialsSupplied.pallets > 0 && (
          <Text style={styles.detailValue}>• Pallets: {containerData.materialsSupplied.pallets}</Text>
        )}
        {containerData.materialsSupplied.shrinkWrap > 0 && (
          <Text style={styles.detailValue}>• Shrink Wrap: {containerData.materialsSupplied.shrinkWrap}</Text>
        )}
        {containerData.materialsSupplied.airBags > 0 && (
          <Text style={styles.detailValue}>• Air Bags: {containerData.materialsSupplied.airBags}</Text>
        )}
        {containerData.materialsSupplied.dunnage > 0 && (
          <Text style={styles.detailValue}>• Dunnage: {containerData.materialsSupplied.dunnage}</Text>
        )}
      </View>

      {containerData.discrepancies && (
        <View style={[styles.section, styles.discrepancySection]}>
          <Text style={styles.sectionTitle}>⚠️ Discrepancies</Text>
          <Text style={styles.discrepancyText}>{containerData.discrepancies}</Text>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Images</Text>
        <Text style={styles.detailValue}>{containerData.images.length} images captured</Text>
      </View>

      <TouchableOpacity
        style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={submitting}
      >
        {submitting ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitButtonText}>Submit & Finish Container</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
        disabled={submitting}
      >
        <Text style={styles.backButtonText}>← Back to Edit</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333'
  },
  section: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333'
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 8
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: '500',
    width: 120,
    color: '#666'
  },
  detailValue: {
    fontSize: 16,
    flex: 1,
    color: '#333'
  },
  discrepancySection: {
    backgroundColor: '#fff3cd',
    borderWidth: 2,
    borderColor: '#ffc107'
  },
  discrepancyText: {
    fontSize: 16,
    color: '#856404'
  },
  submitButton: {
    backgroundColor: '#34C759',
    padding: 18,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc'
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600'
  },
  backButton: {
    padding: 18,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 40
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16
  }
});

export default ReviewScreen;
