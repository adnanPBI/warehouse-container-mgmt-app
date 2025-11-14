import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  RefreshControl,
  Alert,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useFocusEffect } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/AppNavigator';
import { ContainerData } from '../types';
import StorageService from '../services/StorageService';
import { Colors, Spacing, FontSizes, BorderRadius, Shadows } from '../constants/theme';

type ContainerHistoryScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ContainerHistory'>;

interface Props {
  navigation: ContainerHistoryScreenNavigationProp;
}

const ContainerHistoryScreen: React.FC<Props> = ({ navigation }) => {
  const [containers, setContainers] = useState<ContainerData[]>([]);
  const [filteredContainers, setFilteredContainers] = useState<ContainerData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    imports: 0,
    exports: 0,
    deliveries: 0,
    withDiscrepancies: 0,
    completed: 0,
  });

  useFocusEffect(
    useCallback(() => {
      loadContainers();
      loadStatistics();
    }, [])
  );

  const loadContainers = async () => {
    try {
      const data = await StorageService.getContainers();
      setContainers(data);
      setFilteredContainers(data);
    } catch (error) {
      console.error('Error loading containers:', error);
    }
  };

  const loadStatistics = async () => {
    try {
      const statistics = await StorageService.getStatistics();
      setStats(statistics);
    } catch (error) {
      console.error('Error loading statistics:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadContainers();
    await loadStatistics();
    setRefreshing(false);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim() === '') {
      setFilteredContainers(containers);
    } else {
      const filtered = containers.filter(
        container =>
          container.containerNumber.toLowerCase().includes(query.toLowerCase()) ||
          container.doorNumber.toLowerCase().includes(query.toLowerCase()) ||
          container.transactionType.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredContainers(filtered);
    }
  };

  const handleDeleteContainer = (id: string) => {
    Alert.alert(
      'Delete Container',
      'Are you sure you want to delete this container from history?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await StorageService.deleteContainer(id);
              await loadContainers();
              await loadStatistics();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete container');
            }
          },
        },
      ]
    );
  };

  const handleViewContainer = (container: ContainerData) => {
    Alert.alert(
      `Container ${container.containerNumber}`,
      `Type: ${container.transactionType}\nDoor: ${container.doorNumber}\nPiece Count: ${container.pieceCount.length} items\nImages: ${container.images.length}\nDiscrepancies: ${container.discrepancies || 'None'}\nDate: ${new Date(container.createdAt).toLocaleDateString()}`,
      [{ text: 'OK' }]
    );
  };

  const renderStatCard = (label: string, value: number, color: string) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  const renderContainerItem = ({ item }: { item: ContainerData }) => (
    <TouchableOpacity
      style={styles.containerCard}
      onPress={() => handleViewContainer(item)}
      activeOpacity={0.7}
    >
      <View style={styles.containerHeader}>
        <View>
          <Text style={styles.containerNumber}>{item.containerNumber}</Text>
          <Text style={styles.containerDate}>
            {new Date(item.createdAt).toLocaleDateString()} {new Date(item.createdAt).toLocaleTimeString()}
          </Text>
        </View>
        <View style={[styles.typeBadge, getTypeBadgeStyle(item.transactionType)]}>
          <Text style={styles.typeBadgeText}>{item.transactionType}</Text>
        </View>
      </View>

      <View style={styles.containerDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Door #:</Text>
          <Text style={styles.detailValue}>{item.doorNumber}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Items:</Text>
          <Text style={styles.detailValue}>{item.pieceCount.length} types</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Images:</Text>
          <Text style={styles.detailValue}>{item.images.length}</Text>
        </View>
      </View>

      {item.discrepancies && (
        <View style={styles.discrepancyBadge}>
          <Text style={styles.discrepancyText}>⚠ Has Discrepancies</Text>
        </View>
      )}

      {item.finishedAt && (
        <View style={styles.completedBadge}>
          <Text style={styles.completedText}>✓ Completed</Text>
        </View>
      )}

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteContainer(item.id)}
      >
        <Text style={styles.deleteButtonText}>Delete</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const getTypeBadgeStyle = (type: string) => {
    switch (type) {
      case 'Import':
        return { backgroundColor: Colors.info };
      case 'Export':
        return { backgroundColor: Colors.success };
      case 'Delivery':
        return { backgroundColor: Colors.warning };
      default:
        return { backgroundColor: Colors.gray };
    }
  };

  return (
    <View style={styles.container}>
      {/* Statistics */}
      <View style={styles.statsContainer}>
        <View style={styles.statsRow}>
          {renderStatCard('Total', stats.total, Colors.primary)}
          {renderStatCard('Imports', stats.imports, Colors.info)}
        </View>
        <View style={styles.statsRow}>
          {renderStatCard('Exports', stats.exports, Colors.success)}
          {renderStatCard('Deliveries', stats.deliveries, Colors.warning)}
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search containers..."
          value={searchQuery}
          onChangeText={handleSearch}
          placeholderTextColor={Colors.textLight}
        />
      </View>

      {/* List */}
      <FlatList
        data={filteredContainers}
        keyExtractor={item => item.id}
        renderItem={renderContainerItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No containers found</Text>
            <Text style={styles.emptySubtext}>
              {searchQuery ? 'Try a different search' : 'Start processing containers to see them here'}
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  statsContainer: {
    padding: Spacing.lg,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderLeftWidth: 4,
    ...Shadows.sm,
  },
  statValue: {
    fontSize: FontSizes.xxxl,
    fontWeight: 'bold',
    color: Colors.text,
  },
  statLabel: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  searchContainer: {
    padding: Spacing.lg,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  searchInput: {
    backgroundColor: Colors.background,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    fontSize: FontSizes.lg,
    color: Colors.text,
  },
  listContent: {
    padding: Spacing.lg,
  },
  containerCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    ...Shadows.md,
  },
  containerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  containerNumber: {
    fontSize: FontSizes.xl,
    fontWeight: 'bold',
    color: Colors.text,
  },
  containerDate: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  typeBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  typeBadgeText: {
    color: Colors.white,
    fontSize: FontSizes.sm,
    fontWeight: '600',
  },
  containerDetails: {
    marginBottom: Spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xs,
  },
  detailLabel: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
  },
  detailValue: {
    fontSize: FontSizes.md,
    color: Colors.text,
    fontWeight: '600',
  },
  discrepancyBadge: {
    backgroundColor: Colors.warningLight,
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
  },
  discrepancyText: {
    color: Colors.warningDark,
    fontSize: FontSizes.sm,
    fontWeight: '600',
  },
  completedBadge: {
    backgroundColor: Colors.successLight,
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
  },
  completedText: {
    color: Colors.successDark,
    fontSize: FontSizes.sm,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: Colors.dangerLight,
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  deleteButtonText: {
    color: Colors.danger,
    fontSize: FontSizes.md,
    fontWeight: '600',
  },
  emptyContainer: {
    padding: Spacing.xxxl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FontSizes.xl,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: FontSizes.md,
    color: Colors.textLight,
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
});

export default ContainerHistoryScreen;
