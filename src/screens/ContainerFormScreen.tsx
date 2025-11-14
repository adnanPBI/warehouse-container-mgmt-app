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
import { RouteProp } from '@react-navigation/native';
import RNPickerSelect from 'react-native-picker-select';
import uuid from 'react-native-uuid';
import { RootStackParamList } from '../navigation/AppNavigator';
import { ContainerData, PackageCount, MaterialSupplied, TransactionType } from '../types';
import GoogleSheetsService from '../services/GoogleSheetsService';

type ContainerFormScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ContainerForm'>;
type ContainerFormScreenRouteProp = RouteProp<RootStackParamList, 'ContainerForm'>;

interface Props {
  navigation: ContainerFormScreenNavigationProp;
  route: ContainerFormScreenRouteProp;
}

const packageTypes = [
  'Crates', 'Pallets', 'Coils', 'Reels', 'Bundles', 'Cartons', 'Car', 'Bike', 'Boat', 'Other'
];

const ContainerFormScreen: React.FC<Props> = ({ navigation, route }) => {
  const { containerNumber } = route.params;

  const [transactionType, setTransactionType] = useState<TransactionType>('Import');
  const [doorNumber, setDoorNumber] = useState('');
  const [pieceCount, setPieceCount] = useState<PackageCount[]>([]);
  const [materialsSupplied, setMaterialsSupplied] = useState<MaterialSupplied>({
    pallets: 0,
    shrinkWrap: 0,
    airBags: 0,
    dunnage: 0
  });
  const [discrepancies, setDiscrepancies] = useState('');
  const [saving, setSaving] = useState(false);

  // Update door number in real-time
  useEffect(() => {
    if (doorNumber) {
      const timer = setTimeout(() => {
        GoogleSheetsService.updateDoorNumber(containerNumber, doorNumber)
          .catch(err => console.error('Error updating door number:', err));
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [doorNumber]);

  const addPieceCount = () => {
    setPieceCount([...pieceCount, { type: 'Pallets', quantity: 0 }]);
  };

  const updatePieceCount = (index: number, field: 'type' | 'quantity', value: any) => {
    const updated = [...pieceCount];
    updated[index] = { ...updated[index], [field]: value };
    setPieceCount(updated);
  };

  const removePieceCount = (index: number) => {
    setPieceCount(pieceCount.filter((_, i) => i !== index));
  };

  const handleProceedToCamera = () => {
    if (!transactionType || pieceCount.length === 0) {
      Alert.alert('Error', 'Please fill in transaction type and at least one piece count');
      return;
    }

    const containerData: ContainerData = {
      id: uuid.v4() as string,
      containerNumber,
      transactionType,
      pieceCount,
      materialsSupplied,
      discrepancies,
      doorNumber,
      images: [],
      createdAt: new Date().toISOString()
    };

    navigation.navigate('Camera', { containerData });
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Container: {containerNumber}</Text>

      {/* Transaction Type */}
      <Text style={styles.label}>Transaction Type *</Text>
      <View style={styles.radioGroup}>
        {['Import', 'Export', 'Delivery'].map((type) => (
          <TouchableOpacity
            key={type}
            style={[styles.radioButton, transactionType === type && styles.radioButtonSelected]}
            onPress={() => setTransactionType(type as TransactionType)}
          >
            <Text style={[styles.radioText, transactionType === type && styles.radioTextSelected]}>
              {type}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Door Number */}
      <Text style={styles.label}>Door # *</Text>
      <TextInput
        style={styles.input}
        value={doorNumber}
        onChangeText={setDoorNumber}
        placeholder="Enter door number"
        keyboardType="default"
      />

      {/* Piece Count */}
      <View style={styles.sectionHeader}>
        <Text style={styles.label}>Piece Count *</Text>
        <TouchableOpacity onPress={addPieceCount} style={styles.addButton}>
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {pieceCount.map((pc, index) => (
        <View key={index} style={styles.pieceCountRow}>
          <View style={styles.pickerContainer}>
            <RNPickerSelect
              value={pc.type}
              onValueChange={(value) => updatePieceCount(index, 'type', value)}
              items={packageTypes.map(type => ({ label: type, value: type }))}
              style={pickerSelectStyles}
            />
          </View>
          <TextInput
            style={styles.quantityInput}
            value={pc.quantity.toString()}
            onChangeText={(text) => updatePieceCount(index, 'quantity', parseInt(text) || 0)}
            keyboardType="numeric"
            placeholder="Qty"
          />
          <TouchableOpacity onPress={() => removePieceCount(index)} style={styles.removeButton}>
            <Text style={styles.removeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>
      ))}

      {/* Materials Supplied */}
      <Text style={styles.label}>Materials Supplied</Text>
      <View style={styles.materialsGrid}>
        <View style={styles.materialItem}>
          <Text style={styles.materialLabel}>Pallets</Text>
          <TextInput
            style={styles.materialInput}
            value={materialsSupplied.pallets.toString()}
            onChangeText={(text) => setMaterialsSupplied({...materialsSupplied, pallets: parseInt(text) || 0})}
            keyboardType="numeric"
          />
        </View>
        <View style={styles.materialItem}>
          <Text style={styles.materialLabel}>Shrink Wrap</Text>
          <TextInput
            style={styles.materialInput}
            value={materialsSupplied.shrinkWrap.toString()}
            onChangeText={(text) => setMaterialsSupplied({...materialsSupplied, shrinkWrap: parseInt(text) || 0})}
            keyboardType="numeric"
          />
        </View>
        <View style={styles.materialItem}>
          <Text style={styles.materialLabel}>Air Bags</Text>
          <TextInput
            style={styles.materialInput}
            value={materialsSupplied.airBags.toString()}
            onChangeText={(text) => setMaterialsSupplied({...materialsSupplied, airBags: parseInt(text) || 0})}
            keyboardType="numeric"
          />
        </View>
        <View style={styles.materialItem}>
          <Text style={styles.materialLabel}>Dunnage</Text>
          <TextInput
            style={styles.materialInput}
            value={materialsSupplied.dunnage.toString()}
            onChangeText={(text) => setMaterialsSupplied({...materialsSupplied, dunnage: parseInt(text) || 0})}
            keyboardType="numeric"
          />
        </View>
      </View>

      {/* Discrepancies */}
      <Text style={styles.label}>Discrepancies</Text>
      <TextInput
        style={styles.textArea}
        value={discrepancies}
        onChangeText={setDiscrepancies}
        placeholder="Note any discrepancies observed..."
        multiline
        numberOfLines={4}
      />

      <TouchableOpacity style={styles.proceedButton} onPress={handleProceedToCamera}>
        <Text style={styles.proceedButtonText}>Proceed to Camera →</Text>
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
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 15,
    marginBottom: 8,
    color: '#333'
  },
  radioGroup: {
    flexDirection: 'row',
    gap: 10
  },
  radioButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    alignItems: 'center'
  },
  radioButtonSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#E3F2FD'
  },
  radioText: {
    fontSize: 14,
    color: '#666'
  },
  radioTextSelected: {
    color: '#007AFF',
    fontWeight: '600'
  },
  input: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15
  },
  addButton: {
    backgroundColor: '#007AFF',
    padding: 8,
    paddingHorizontal: 15,
    borderRadius: 6
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600'
  },
  pieceCountRow: {
    flexDirection: 'row',
    marginBottom: 10,
    alignItems: 'center',
    gap: 10
  },
  pickerContainer: {
    flex: 2,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd'
  },
  quantityInput: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    textAlign: 'center'
  },
  removeButton: {
    backgroundColor: '#ff3b30',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center'
  },
  removeButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold'
  },
  materialsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  materialItem: {
    width: '48%',
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd'
  },
  materialLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5
  },
  materialInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 8,
    textAlign: 'center',
    fontSize: 16
  },
  textArea: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top'
  },
  proceedButton: {
    backgroundColor: '#007AFF',
    padding: 18,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 40
  },
  proceedButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600'
  }
});

const pickerSelectStyles = {
  inputIOS: {
    padding: 12,
    fontSize: 16,
    color: '#333'
  },
  inputAndroid: {
    padding: 12,
    fontSize: 16,
    color: '#333'
  }
};

export default ContainerFormScreen;
