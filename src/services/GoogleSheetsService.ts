import axios from 'axios';
import { CONFIG } from '../config/config';
import { ContainerData } from '../types';

class GoogleSheetsService {
  private baseURL = 'https://sheets.googleapis.com/v4/spreadsheets';

  // Fetch all rows from the sheet
  async getRows(): Promise<any[]> {
    try {
      const response = await axios.get(
        `${this.baseURL}/${CONFIG.GOOGLE_SHEETS.SPREADSHEET_ID}/values/${CONFIG.GOOGLE_SHEETS.SHEET_NAME}`,
        {
          params: { key: CONFIG.GOOGLE_SHEETS.API_KEY }
        }
      );
      return response.data.values || [];
    } catch (error) {
      console.error('Error fetching rows:', error);
      throw error;
    }
  }

  // Find row index by container number
  async findRowByContainerNumber(containerNumber: string): Promise<number> {
    const rows = await this.getRows();
    return rows.findIndex((row: any[]) => row[0] === containerNumber);
  }

  // Update Door # in real-time
  async updateDoorNumber(containerNumber: string, doorNumber: string): Promise<void> {
    try {
      const rowIndex = await this.findRowByContainerNumber(containerNumber);

      if (rowIndex === -1) {
        // Create new row if container doesn't exist
        await this.appendRow(containerNumber, { doorNumber });
        return;
      }

      // Update existing row (assuming Door # is in column D)
      await axios.put(
        `${this.baseURL}/${CONFIG.GOOGLE_SHEETS.SPREADSHEET_ID}/values/${CONFIG.GOOGLE_SHEETS.SHEET_NAME}!D${rowIndex + 1}`,
        {
          values: [[doorNumber]]
        },
        {
          params: {
            key: CONFIG.GOOGLE_SHEETS.API_KEY,
            valueInputOption: 'RAW'
          }
        }
      );
    } catch (error) {
      console.error('Error updating door number:', error);
      throw error;
    }
  }

  // Append new row
  async appendRow(containerNumber: string, data: Partial<ContainerData>): Promise<void> {
    try {
      const row = [
        containerNumber,
        data.transactionType || '',
        this.formatPieceCount(data.pieceCount),
        data.doorNumber || '',
        this.formatMaterials(data.materialsSupplied),
        data.discrepancies || '',
        new Date().toISOString().split('T')[0],
        'In Progress',
        data.boxShareableLink || ''
      ];

      await axios.post(
        `${this.baseURL}/${CONFIG.GOOGLE_SHEETS.SPREADSHEET_ID}/values/${CONFIG.GOOGLE_SHEETS.SHEET_NAME}:append`,
        {
          values: [row]
        },
        {
          params: {
            key: CONFIG.GOOGLE_SHEETS.API_KEY,
            valueInputOption: 'RAW',
            insertDataOption: 'INSERT_ROWS'
          }
        }
      );
    } catch (error) {
      console.error('Error appending row:', error);
      throw error;
    }
  }

  // Mark container as finished and change row color
  async markContainerFinished(containerNumber: string, containerData: ContainerData): Promise<void> {
    try {
      const rowIndex = await this.findRowByContainerNumber(containerNumber);

      if (rowIndex === -1) {
        throw new Error('Container not found');
      }

      // Update the entire row
      const row = [
        containerNumber,
        containerData.transactionType,
        this.formatPieceCount(containerData.pieceCount),
        containerData.doorNumber,
        this.formatMaterials(containerData.materialsSupplied),
        containerData.discrepancies,
        new Date().toISOString().split('T')[0],
        'Completed',
        containerData.boxShareableLink || ''
      ];

      await axios.put(
        `${this.baseURL}/${CONFIG.GOOGLE_SHEETS.SPREADSHEET_ID}/values/${CONFIG.GOOGLE_SHEETS.SHEET_NAME}!A${rowIndex + 1}:I${rowIndex + 1}`,
        {
          values: [row]
        },
        {
          params: {
            key: CONFIG.GOOGLE_SHEETS.API_KEY,
            valueInputOption: 'RAW'
          }
        }
      );

      // Change row color to green (requires authenticated requests)
      await this.changeRowColor(rowIndex + 1);
    } catch (error) {
      console.error('Error marking container finished:', error);
      throw error;
    }
  }

  // Change row color (requires OAuth2 authentication)
  private async changeRowColor(rowIndex: number): Promise<void> {
    // This requires OAuth2 token with write permissions
    // Implement using Google Auth library or backend service
    try {
      const requests = [{
        repeatCell: {
          range: {
            sheetId: 0,
            startRowIndex: rowIndex,
            endRowIndex: rowIndex + 1
          },
          cell: {
            userEnteredFormat: {
              backgroundColor: {
                red: 0.8,
                green: 1.0,
                blue: 0.8
              }
            }
          },
          fields: 'userEnteredFormat.backgroundColor'
        }
      }];

      // This endpoint requires OAuth2 authentication
      // You'll need to implement server-side authentication or use service account
      console.log('Row color change queued for rowIndex:', rowIndex);
    } catch (error) {
      console.error('Error changing row color:', error);
    }
  }

  private formatPieceCount(pieceCount?: any[]): string {
    if (!pieceCount || pieceCount.length === 0) return '';
    return pieceCount.map(pc => `${pc.quantity} ${pc.type}`).join(', ');
  }

  private formatMaterials(materials?: any): string {
    if (!materials) return '';
    const parts = [];
    if (materials.pallets > 0) parts.push(`${materials.pallets} Pallets`);
    if (materials.shrinkWrap > 0) parts.push(`${materials.shrinkWrap} Shrink Wrap`);
    if (materials.airBags > 0) parts.push(`${materials.airBags} Air Bags`);
    if (materials.dunnage > 0) parts.push(`${materials.dunnage} Dunnage`);
    return parts.join(', ');
  }
}

export default new GoogleSheetsService();
