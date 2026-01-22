import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  FlatList,
  Image,
  ActivityIndicator
} from 'react-native';
import { Camera, useCameraDevices } from 'react-native-vision-camera';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import uuid from 'react-native-uuid';
import { RootStackParamList } from '../navigation/AppNavigator';
import { ContainerData, ImageData } from '../types';

type CameraScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Camera'>;
type CameraScreenRouteProp = RouteProp<RootStackParamList, 'Camera'>;

interface Props {
  navigation: CameraScreenNavigationProp;
  route: CameraScreenRouteProp;
}

const CameraScreen: React.FC<Props> = ({ navigation, route }) => {
  const { containerData } = route.params;
  const [images, setImages] = useState<ImageData[]>([]);
  const [cameraActive, setCameraActive] = useState(true);
  const [processing, setProcessing] = useState(false);

  const cameraRef = useRef<Camera>(null);
  const devices = useCameraDevices();
  const device = devices.back;

  const takePicture = async () => {
    if (!cameraRef.current) return;

    try {
      setProcessing(true);
      const photo = await cameraRef.current.takePhoto({
        qualityPrioritization: 'quality',
        flash: 'auto'
      });

      const newImage: ImageData = {
        id: uuid.v4() as string,
        uri: photo.path,
        rotation: 0,
        timestamp: new Date().toISOString()
      };

      setImages([...images, newImage]);
    } catch (error) {
      console.error('Error taking picture:', error);
      Alert.alert('Error', 'Failed to capture image');
    } finally {
      setProcessing(false);
    }
  };

  const rotateImage = async (imageId: string) => {
    const imageIndex = images.findIndex(img => img.id === imageId);
    if (imageIndex === -1) return;

    try {
      const currentImage = images[imageIndex];
      const newRotation = (currentImage.rotation + 90) % 360;

      const manipulatedImage = await manipulateAsync(
        currentImage.uri,
        [{ rotate: 90 }],
        { compress: 0.8, format: SaveFormat.JPEG }
      );

      const updatedImages = [...images];
      updatedImages[imageIndex] = {
        ...currentImage,
        uri: manipulatedImage.uri,
        rotation: newRotation
      };
      setImages(updatedImages);
    } catch (error) {
      console.error('Error rotating image:', error);
    }
  };

  const deleteImage = (imageId: string) => {
    Alert.alert(
      'Delete Image',
      'Are you sure you want to delete this image?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => setImages(images.filter(img => img.id !== imageId))
        }
      ]
    );
  };

  const reorderImages = (fromIndex: number, toIndex: number) => {
    const reordered = [...images];
    const [removed] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, removed);
    setImages(reordered);
  };

  const handleFinish = () => {
    if (images.length === 0) {
      Alert.alert('No Images', 'Please capture at least one image before finishing');
      return;
    }

    const updatedContainerData: ContainerData = {
      ...containerData,
      images
    };

    navigation.navigate('Review', { containerData: updatedContainerData });
  };

  if (!device) {
    return (
      <View style={styles.container}>
        <Text>Loading camera...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {cameraActive ? (
        <View style={styles.cameraContainer}>
          <Camera
            ref={cameraRef}
            style={styles.camera}
            device={device}
            isActive={cameraActive}
            photo={true}
          />

          <View style={styles.cameraControls}>
            <TouchableOpacity
              style={styles.galleryButton}
              onPress={() => setCameraActive(false)}
            >
              <Text style={styles.galleryButtonText}>
                Gallery ({images.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.captureButton, processing && styles.captureButtonDisabled]}
              onPress={takePicture}
              disabled={processing}
            >
              {processing ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <View style={styles.captureButtonInner} />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.finishButton}
              onPress={handleFinish}
            >
              <Text style={styles.finishButtonText}>Finish</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.galleryContainer}>
          <View style={styles.galleryHeader}>
            <Text style={styles.galleryTitle}>
              Images ({images.length})
            </Text>
            <TouchableOpacity onPress={() => setCameraActive(true)}>
              <Text style={styles.backToCameraText}>Back to Camera</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={images}
            keyExtractor={item => item.id}
            numColumns={2}
            renderItem={({ item, index }) => (
              <View style={styles.imageCard}>
                <Image source={{ uri: `file://${item.uri}` }} style={styles.thumbnail} />
                <View style={styles.imageActions}>
                  <TouchableOpacity onPress={() => rotateImage(item.id)}>
                    <Text style={styles.actionText}>↻</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteImage(item.id)}>
                    <Text style={styles.actionText}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />

          <TouchableOpacity style={styles.finishButtonBottom} onPress={handleFinish}>
            <Text style={styles.finishButtonText}>Continue to Review →</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000'
  },
  cameraContainer: {
    flex: 1
  },
  camera: {
    flex: 1
  },
  cameraControls: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 20
  },
  galleryButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 15,
    borderRadius: 8
  },
  galleryButtonText: {
    color: '#fff',
    fontWeight: '600'
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#007AFF'
  },
  captureButtonDisabled: {
    opacity: 0.5
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff'
  },
  finishButton: {
    backgroundColor: '#34C759',
    padding: 15,
    borderRadius: 8
  },
  finishButtonText: {
    color: '#fff',
    fontWeight: '600'
  },
  galleryContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5'
  },
  galleryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd'
  },
  galleryTitle: {
    fontSize: 20,
    fontWeight: 'bold'
  },
  backToCameraText: {
    color: '#007AFF',
    fontSize: 16
  },
  imageCard: {
    flex: 1,
    margin: 5,
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden'
  },
  thumbnail: {
    width: '100%',
    height: 150,
    resizeMode: 'cover'
  },
  imageActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 10
  },
  actionText: {
    fontSize: 24
  },
  finishButtonBottom: {
    backgroundColor: '#007AFF',
    padding: 18,
    margin: 20,
    borderRadius: 8,
    alignItems: 'center'
  }
});

export default CameraScreen;
