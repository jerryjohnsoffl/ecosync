import { getOAuthToken } from './authService';

const SPREADSHEET_NAME = "EcoSync Carbon Ledger";

const getHeaders = () => {
  const token = getOAuthToken();
  if (!token) throw new Error("No Google OAuth token found. Please sign in again.");
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};

export const findOrCreateLedger = async () => {
  // 1. Search in Drive
  const query = `name='${SPREADSHEET_NAME}' and mimeType='application/vnd.google-apps.spreadsheet' and trashed=false`;
  const driveRes = await fetch(`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}`, {
    headers: getHeaders()
  });
  const driveData = await driveRes.json();
  
  if (driveData.files && driveData.files.length > 0) {
    return driveData.files[0].id;
  }

  // 2. If not found, create it using Sheets API
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      properties: { title: SPREADSHEET_NAME }
    })
  });
  const createData = await createRes.json();
  const spreadsheetId = createData.spreadsheetId;

  // 3. Initialize headers
  await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1:D1:append?valueInputOption=USER_ENTERED`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      range: "Sheet1!A1:D1",
      majorDimension: "ROWS",
      values: [["Date", "Action", "Category", "Notes"]]
    })
  });

  return spreadsheetId;
};

export const logAction = async (spreadsheetId, data) => {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A:D:append?valueInputOption=USER_ENTERED`;
  const response = await fetch(url, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      range: "Sheet1!A:D",
      majorDimension: "ROWS",
      values: [[data.date, data.action, data.category, data.notes || ""]]
    })
  });
  
  if (!response.ok) {
    const err = await response.json();
    throw new Error(`Failed to log action: ${err.error?.message || response.statusText}`);
  }
  return response.json();
};

export const getRecentLogs = async (spreadsheetId, days = 7) => {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A:D`;
  const response = await fetch(url, {
    headers: getHeaders()
  });
  
  if (!response.ok) {
    const err = await response.json();
    throw new Error(`Failed to fetch logs: ${err.error?.message || response.statusText}`);
  }
  
  const data = await response.json();
  const rows = data.values || [];
  if (rows.length <= 1) return []; // Only headers or empty

  const headers = rows[0];
  const logs = rows.slice(1).map((row) => {
    let obj = {};
    headers.forEach((header, index) => {
      obj[header.toLowerCase()] = row[index] || "";
    });
    return obj;
  });

  // Simple client-side filter for recent days
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  return logs.filter(log => {
    const logDate = new Date(log.date);
    return logDate >= cutoffDate;
  });
};
