import axios from 'axios';
import RNFS from 'react-native-fs';
import { CONFIG } from '../config/config';

class BoxService {
  private baseURL = 'https://api.box.com/2.0';
  private uploadURL = 'https://upload.box.com/api/2.0';

  // Upload single file to Box
  async uploadFile(filePath: string, fileName: string): Promise<string> {
    try {
      const fileData = await RNFS.readFile(filePath, 'base64');

      const formData = new FormData();
      formData.append('attributes', JSON.stringify({
        name: fileName,
        parent: { id: CONFIG.BOX.FOLDER_ID }
      }));
      formData.append('file', {
        uri: `file://${filePath}`,
        type: 'application/octet-stream',
        name: fileName
      } as any);

      const response = await axios.post(
        `${this.uploadURL}/files/content`,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${CONFIG.BOX.ACCESS_TOKEN}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      return response.data.entries[0].id;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  }

  // Create shareable link
  async createShareableLink(fileId: string): Promise<string> {
    try {
      const response = await axios.put(
        `${this.baseURL}/files/${fileId}`,
        {
          shared_link: {
            access: 'open',
            permissions: {
              can_download: true,
              can_preview: true
            }
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${CONFIG.BOX.ACCESS_TOKEN}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data.shared_link.url;
    } catch (error) {
      console.error('Error creating shareable link:', error);
      throw error;
    }
  }

  // Upload multiple images and PDF, return folder shareable link
  async uploadContainerFiles(
    containerNumber: string,
    imagePaths: string[],
    pdfPath: string
  ): Promise<string> {
    try {
      // Create folder for this container
      const folderResponse = await axios.post(
        `${this.baseURL}/folders`,
        {
          name: `Container_${containerNumber}_${Date.now()}`,
          parent: { id: CONFIG.BOX.FOLDER_ID }
        },
        {
          headers: {
            'Authorization': `Bearer ${CONFIG.BOX.ACCESS_TOKEN}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const folderId = folderResponse.data.id;

      // Upload all images
      for (let i = 0; i < imagePaths.length; i++) {
        await this.uploadToFolder(imagePaths[i], `image_${i + 1}.jpg`, folderId);
      }

      // Upload PDF
      await this.uploadToFolder(pdfPath, `report_${containerNumber}.pdf`, folderId);

      // Create shareable link for the folder
      const folderLinkResponse = await axios.put(
        `${this.baseURL}/folders/${folderId}`,
        {
          shared_link: {
            access: 'open',
            permissions: {
              can_download: true,
              can_preview: true
            }
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${CONFIG.BOX.ACCESS_TOKEN}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return folderLinkResponse.data.shared_link.url;
    } catch (error) {
      console.error('Error uploading container files:', error);
      throw error;
    }
  }

  private async uploadToFolder(filePath: string, fileName: string, folderId: string): Promise<void> {
    const formData = new FormData();
    formData.append('attributes', JSON.stringify({
      name: fileName,
      parent: { id: folderId }
    }));
    formData.append('file', {
      uri: `file://${filePath}`,
      type: 'application/octet-stream',
      name: fileName
    } as any);

    await axios.post(
      `${this.uploadURL}/files/content`,
      formData,
      {
        headers: {
          'Authorization': `Bearer ${CONFIG.BOX.ACCESS_TOKEN}`,
          'Content-Type': 'multipart/form-data'
        }
      }
    );
  }
}

export default new BoxService();
