import AsyncStorage from '@react-native-async-storage/async-storage';
import { ContainerData } from '../types';

const KEYS = {
  CONTAINERS: '@warehouse_containers',
  DRAFTS: '@warehouse_drafts',
  SETTINGS: '@warehouse_settings',
};

class StorageService {
  // Save container to history
  async saveContainer(container: ContainerData): Promise<void> {
    try {
      const existing = await this.getContainers();
      const updated = [container, ...existing];
      await AsyncStorage.setItem(KEYS.CONTAINERS, JSON.stringify(updated));
    } catch (error) {
      console.error('Error saving container:', error);
      throw error;
    }
  }

  // Get all containers from history
  async getContainers(): Promise<ContainerData[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.CONTAINERS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting containers:', error);
      return [];
    }
  }

  // Search containers
  async searchContainers(query: string): Promise<ContainerData[]> {
    try {
      const containers = await this.getContainers();
      const lowerQuery = query.toLowerCase();

      return containers.filter(container =>
        container.containerNumber.toLowerCase().includes(lowerQuery) ||
        container.doorNumber.toLowerCase().includes(lowerQuery) ||
        container.transactionType.toLowerCase().includes(lowerQuery) ||
        container.discrepancies.toLowerCase().includes(lowerQuery)
      );
    } catch (error) {
      console.error('Error searching containers:', error);
      return [];
    }
  }

  // Get container by ID
  async getContainerById(id: string): Promise<ContainerData | null> {
    try {
      const containers = await this.getContainers();
      return containers.find(c => c.id === id) || null;
    } catch (error) {
      console.error('Error getting container by ID:', error);
      return null;
    }
  }

  // Delete container from history
  async deleteContainer(id: string): Promise<void> {
    try {
      const containers = await this.getContainers();
      const filtered = containers.filter(c => c.id !== id);
      await AsyncStorage.setItem(KEYS.CONTAINERS, JSON.stringify(filtered));
    } catch (error) {
      console.error('Error deleting container:', error);
      throw error;
    }
  }

  // Save draft (for offline editing)
  async saveDraft(container: ContainerData): Promise<void> {
    try {
      const drafts = await this.getDrafts();
      const existingIndex = drafts.findIndex(d => d.id === container.id);

      if (existingIndex >= 0) {
        drafts[existingIndex] = container;
      } else {
        drafts.push(container);
      }

      await AsyncStorage.setItem(KEYS.DRAFTS, JSON.stringify(drafts));
    } catch (error) {
      console.error('Error saving draft:', error);
      throw error;
    }
  }

  // Get all drafts
  async getDrafts(): Promise<ContainerData[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.DRAFTS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting drafts:', error);
      return [];
    }
  }

  // Delete draft
  async deleteDraft(id: string): Promise<void> {
    try {
      const drafts = await this.getDrafts();
      const filtered = drafts.filter(d => d.id !== id);
      await AsyncStorage.setItem(KEYS.DRAFTS, JSON.stringify(filtered));
    } catch (error) {
      console.error('Error deleting draft:', error);
      throw error;
    }
  }

  // Clear all drafts
  async clearDrafts(): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.DRAFTS, JSON.stringify([]));
    } catch (error) {
      console.error('Error clearing drafts:', error);
      throw error;
    }
  }

  // Save settings
  async saveSettings(settings: any): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving settings:', error);
      throw error;
    }
  }

  // Get settings
  async getSettings(): Promise<any> {
    try {
      const data = await AsyncStorage.getItem(KEYS.SETTINGS);
      return data ? JSON.parse(data) : {};
    } catch (error) {
      console.error('Error getting settings:', error);
      return {};
    }
  }

  // Clear all data
  async clearAll(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([KEYS.CONTAINERS, KEYS.DRAFTS, KEYS.SETTINGS]);
    } catch (error) {
      console.error('Error clearing all data:', error);
      throw error;
    }
  }

  // Get statistics
  async getStatistics(): Promise<{
    total: number;
    imports: number;
    exports: number;
    deliveries: number;
    withDiscrepancies: number;
    completed: number;
  }> {
    try {
      const containers = await this.getContainers();

      return {
        total: containers.length,
        imports: containers.filter(c => c.transactionType === 'Import').length,
        exports: containers.filter(c => c.transactionType === 'Export').length,
        deliveries: containers.filter(c => c.transactionType === 'Delivery').length,
        withDiscrepancies: containers.filter(c => c.discrepancies).length,
        completed: containers.filter(c => c.finishedAt).length,
      };
    } catch (error) {
      console.error('Error getting statistics:', error);
      return {
        total: 0,
        imports: 0,
        exports: 0,
        deliveries: 0,
        withDiscrepancies: 0,
        completed: 0,
      };
    }
  }
}

export default new StorageService();
