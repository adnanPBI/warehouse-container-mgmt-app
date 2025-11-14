import PDFLib from 'react-native-pdf-lib';
import RNFS from 'react-native-fs';
import { ContainerData } from '../types';

class PDFService {
  async generateReport(containerData: ContainerData, imagePaths: string[]): Promise<string> {
    try {
      const pdfPath = `${RNFS.DocumentDirectoryPath}/report_${containerData.containerNumber}_${Date.now()}.pdf`;

      // Create PDF pages
      const pages = [];

      // First page - Report details
      const reportPage = PDFLib.PDFPage.create()
        .setMediaBox(200, 200, 612, 792)
        .drawText(`${containerData.transactionType === 'Import' ? 'STRIPPING' : 'LOADING'} REPORT`, {
          x: 50,
          y: 750,
          fontSize: 24,
          color: '#000000'
        })
        .drawText(`Container #: ${containerData.containerNumber}`, {
          x: 50,
          y: 700,
          fontSize: 14
        })
        .drawText(`Type: ${containerData.transactionType}`, {
          x: 50,
          y: 680,
          fontSize: 14
        })
        .drawText(`Door #: ${containerData.doorNumber}`, {
          x: 50,
          y: 660,
          fontSize: 14
        })
        .drawText(`Date: ${new Date().toLocaleDateString()}`, {
          x: 50,
          y: 640,
          fontSize: 14
        })
        .drawText(`Piece Count:`, {
          x: 50,
          y: 600,
          fontSize: 14,
          fontWeight: 'bold'
        });

      let yPosition = 580;
      containerData.pieceCount.forEach(pc => {
        reportPage.drawText(`  - ${pc.quantity} ${pc.type}`, {
          x: 50,
          y: yPosition,
          fontSize: 12
        });
        yPosition -= 20;
      });

      yPosition -= 20;
      reportPage.drawText(`Materials Supplied:`, {
        x: 50,
        y: yPosition,
        fontSize: 14,
        fontWeight: 'bold'
      });

      yPosition -= 20;
      const materials = containerData.materialsSupplied;
      if (materials.pallets > 0) {
        reportPage.drawText(`  - Pallets: ${materials.pallets}`, { x: 50, y: yPosition, fontSize: 12 });
        yPosition -= 20;
      }
      if (materials.shrinkWrap > 0) {
        reportPage.drawText(`  - Shrink Wrap: ${materials.shrinkWrap}`, { x: 50, y: yPosition, fontSize: 12 });
        yPosition -= 20;
      }
      if (materials.airBags > 0) {
        reportPage.drawText(`  - Air Bags: ${materials.airBags}`, { x: 50, y: yPosition, fontSize: 12 });
        yPosition -= 20;
      }
      if (materials.dunnage > 0) {
        reportPage.drawText(`  - Dunnage: ${materials.dunnage}`, { x: 50, y: yPosition, fontSize: 12 });
        yPosition -= 20;
      }

      if (containerData.discrepancies) {
        yPosition -= 20;
        reportPage.drawText(`Discrepancies:`, {
          x: 50,
          y: yPosition,
          fontSize: 14,
          fontWeight: 'bold',
          color: '#FF0000'
        });
        yPosition -= 20;
        reportPage.drawText(containerData.discrepancies, {
          x: 50,
          y: yPosition,
          fontSize: 12,
          color: '#FF0000'
        });
      }

      pages.push(reportPage);

      // Add image pages
      for (const imagePath of imagePaths) {
        const imagePage = PDFLib.PDFPage.create()
          .setMediaBox(200, 200, 612, 792)
          .drawImage(imagePath, {
            x: 50,
            y: 100,
            width: 512,
            height: 650,
            fit: 'contain'
          });
        pages.push(imagePage);
      }

      // Create PDF document
      await PDFLib.PDFDocument.create(pdfPath)
        .addPages(pages)
        .write();

      return pdfPath;
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw error;
    }
  }
}

export default new PDFService();
