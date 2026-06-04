#!/usr/bin/env node

/**
 * Initialize Google Sheet with headers
 * Usage: node scripts/initGoogleSheet.js
 */

require('dotenv').config();
const { initializeSheet } = require('../utils/googleSheetsHelper');

const GOOGLE_SHEET_ID = process.env.GOOGLE_SHEET_ID;

if (!GOOGLE_SHEET_ID) {
  console.error('❌ Error: GOOGLE_SHEET_ID environment variable not set');
  process.exit(1);
}

console.log('🚀 Initializing Google Sheet...');
console.log(`📊 Sheet ID: ${GOOGLE_SHEET_ID}`);

initializeSheet(GOOGLE_SHEET_ID)
  .then(() => {
    console.log('✓ Google Sheet initialized successfully with headers');
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ Failed to initialize sheet:', err.message);
    process.exit(1);
  });
