const { google } = require('googleapis');
const path = require('path');
const fs = require('fs');

// Path to service account key
const keyPath = path.join(__dirname, '../config/google-sheets-key.json');

let auth = null;
let sheets = null;

// Initialize auth only if key file exists
function initializeAuth() {
  if (auth) return; // Already initialized
  
  if (!fs.existsSync(keyPath)) {
    console.warn(`⚠️ Google Sheets key file not found at: ${keyPath}`);
    return false;
  }

  try {
    auth = new google.auth.GoogleAuth({
      keyFile: keyPath,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    sheets = google.sheets({ version: 'v4', auth });
    console.log('✓ Google Sheets authentication initialized');
    return true;
  } catch (err) {
    console.error('❌ Failed to initialize Google Sheets auth:', err.message);
    return false;
  }
}

/**
 * Save a single registration to Google Sheet
 * @param {string} spreadsheetId - Your Google Sheet ID
 * @param {object} registration - The registration document
 */
async function saveRegistrationToSheet(spreadsheetId, registration) {
  if (!initializeAuth()) {
    console.warn('⚠️ Skipping Google Sheets sync - auth not initialized');
    return null;
  }

  try {
    const row = flattenRegistrationRow(registration);
    
    // Append row to sheet
    const response = await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'Sheet1!A:Z',
      valueInputOption: 'USER_ENTERED',
      resource: {
        values: [row],
      },
    });

    console.log(`✓ Registration saved to Google Sheets (Row ${response.data.updates.updatedRows})`);
    return response.data;
  } catch (error) {
    console.error('❌ Error saving to Google Sheets:', error.message);
    throw error;
  }
}

/**
 * Flatten registration data into array format for sheets
 */
function flattenRegistrationRow(reg) {
  const p = reg.personal || {};
  const pa = reg.presentAddress || {};
  const emp = reg.employment || {};
  const jp = reg.jobPreference || {};

  return [
    new Date().toISOString(), // Timestamp
    reg._id?.toString() || '',
    p.surname || '',
    p.firstName || '',
    p.middleName || '',
    p.dateOfBirth || '',
    p.sex || '',
    p.civilStatus || '',
    p.contactNumbers || '',
    p.email || '',
    pa.barangay || '',
    pa.city || '',
    pa.province || '',
    emp.status || '',
    (jp.occupations || []).join('; '),
    reg.status || 'pending',
    new Date(reg.createdAt).toLocaleDateString() || '',
  ];
}

/**
 * Initialize sheet with headers (run once)
 */
async function initializeSheet(spreadsheetId) {
  if (!initializeAuth()) {
    throw new Error('Google Sheets auth not initialized');
  }

  try {
    const headers = [
      'Timestamp',
      'Application ID',
      'Surname',
      'First Name',
      'Middle Name',
      'Date of Birth',
      'Sex',
      'Civil Status',
      'Contact Number',
      'Email',
      'Barangay',
      'City',
      'Province',
      'Employment Status',
      'Job Preferences',
      'Status',
      'Submitted Date',
    ];

    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: 'Sheet1!A1:Q1',
      valueInputOption: 'USER_ENTERED',
      resource: {
        values: [headers],
      },
    });

    console.log('✓ Sheet initialized with headers');
  } catch (error) {
    console.error('❌ Error initializing sheet:', error.message);
    throw error;
  }
}

module.exports = {
  saveRegistrationToSheet,
  initializeSheet,
  flattenRegistrationRow,
};
