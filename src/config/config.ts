export const CONFIG = {
  // Google Sheets Configuration
  GOOGLE_SHEETS: {
    API_KEY: process.env.GOOGLE_API_KEY || 'YOUR_GOOGLE_API_KEY',
    SPREADSHEET_ID: process.env.SPREADSHEET_ID || 'YOUR_SPREADSHEET_ID',
    SHEET_NAME: 'Containers',
  },

  // Box.com Configuration
  BOX: {
    CLIENT_ID: process.env.BOX_CLIENT_ID || 'YOUR_BOX_CLIENT_ID',
    CLIENT_SECRET: process.env.BOX_CLIENT_SECRET || 'YOUR_BOX_CLIENT_SECRET',
    FOLDER_ID: process.env.BOX_FOLDER_ID || 'YOUR_BOX_FOLDER_ID',
    ACCESS_TOKEN: process.env.BOX_ACCESS_TOKEN || 'YOUR_BOX_ACCESS_TOKEN',
  },

  // Admin notification
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'admin@yourcompany.com',

  // App settings
  MAX_IMAGES_PER_CONTAINER: 50,
  IMAGE_QUALITY: 0.8,
};
