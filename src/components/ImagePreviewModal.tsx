import React, { useState } from 'react';
import {
  View,
  Image,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Text,
  ScrollView,
  Dimensions,
  StatusBar,
} from 'react-native';
import { Colors, Spacing, FontSizes } from '../constants/theme';

interface ImagePreviewModalProps {
  visible: boolean;
  imageUri: string;
  onClose: () => void;
  onRotate?: () => void;
  onDelete?: () => void;
  imageIndex?: number;
  totalImages?: number;
}

const { width, height } = Dimensions.get('window');

const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({
  visible,
  imageUri,
  onClose,
  onRotate,
  onDelete,
  imageIndex,
  totalImages,
}) => {
  const [scale, setScale] = useState(1);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <StatusBar hidden />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerText}>
            {imageIndex !== undefined && totalImages !== undefined
              ? `Image ${imageIndex + 1} of ${totalImages}`
              : 'Image Preview'}
          </Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Image */}
        <ScrollView
          contentContainerStyle={styles.imageContainer}
          maximumZoomScale={3}
          minimumZoomScale={1}
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
        >
          <Image
            source={{ uri: `file://${imageUri}` }}
            style={styles.image}
            resizeMode="contain"
          />
        </ScrollView>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          {onRotate && (
            <TouchableOpacity onPress={onRotate} style={styles.actionButton}>
              <Text style={styles.actionIcon}>↻</Text>
              <Text style={styles.actionText}>Rotate</Text>
            </TouchableOpacity>
          )}
          {onDelete && (
            <TouchableOpacity onPress={onDelete} style={[styles.actionButton, styles.deleteButton]}>
              <Text style={styles.actionIcon}>🗑️</Text>
              <Text style={styles.actionText}>Delete</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.black,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    paddingTop: Spacing.xxxl + 10,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  headerText: {
    color: Colors.white,
    fontSize: FontSizes.lg,
    fontWeight: '600',
  },
  closeButton: {
    padding: Spacing.sm,
  },
  closeText: {
    color: Colors.white,
    fontSize: FontSizes.xxxl,
    fontWeight: 'bold',
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: width,
    height: height - 200,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xl,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  actionButton: {
    alignItems: 'center',
    padding: Spacing.md,
    minWidth: 100,
  },
  deleteButton: {
    // Additional styles for delete button if needed
  },
  actionIcon: {
    fontSize: FontSizes.xxxl,
    marginBottom: Spacing.xs,
  },
  actionText: {
    color: Colors.white,
    fontSize: FontSizes.md,
    fontWeight: '600',
  },
});

export default ImagePreviewModal;
