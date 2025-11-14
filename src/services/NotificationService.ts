import axios from 'axios';
import { CONFIG } from '../config/config';
import { ContainerData } from '../types';

class NotificationService {
  // Send email notification for discrepancies
  async notifyDiscrepancy(containerData: ContainerData): Promise<void> {
    if (!containerData.discrepancies) return;

    try {
      // Use your email service (SendGrid, AWS SES, etc.)
      // This is a placeholder implementation
      const emailData = {
        to: CONFIG.ADMIN_EMAIL,
        subject: `Discrepancy Alert - Container ${containerData.containerNumber}`,
        body: `
          Container Number: ${containerData.containerNumber}
          Type: ${containerData.transactionType}
          Door Number: ${containerData.doorNumber}

          DISCREPANCIES:
          ${containerData.discrepancies}

          Date: ${new Date().toLocaleString()}

          Box Link: ${containerData.boxShareableLink || 'Pending'}
        `
      };

      // Implement your email service here
      console.log('Discrepancy notification sent:', emailData);

    } catch (error) {
      console.error('Error sending notification:', error);
    }
  }

  // Send push notification (optional)
  async sendPushNotification(title: string, body: string): Promise<void> {
    // Implement push notification service if needed
    console.log('Push notification:', title, body);
  }
}

export default new NotificationService();
