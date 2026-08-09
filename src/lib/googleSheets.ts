import { InvoiceExtraction } from '../types';

export const SPREADSHEET_ID = '1nhFLSlPBOF76K9swUPJtBV4GeO3sVZPY7G4v7N9OO2w';
export const SPREADSHEET_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit?gid=402516533#gid=402516533`;
export const TARGET_SHEET_NAME = '01_Invoice_Extractions';

export interface SheetUploadResult {
  success: boolean;
  updatedRange?: string;
  updatedRows?: number;
  error?: string;
}

export async function appendInvoiceToGoogleSheet(
  accessToken: string,
  extraction: InvoiceExtraction
): Promise<SheetUploadResult> {
  if (!accessToken) {
    return { success: false, error: 'Google Access Token is missing. Please sign in with Google.' };
  }

  const flagsStr = extraction.reviewFlags && extraction.reviewFlags.length > 0 
    ? extraction.reviewFlags.join('; ') 
    : 'None';

  const rowsToAppend: any[][] = [];

  if (extraction.lineItems && extraction.lineItems.length > 0) {
    for (let i = 0; i < extraction.lineItems.length; i++) {
      const item = extraction.lineItems[i];
      const invoiceNoVal = i === 0 ? (extraction.invoiceNo || 'N/A') : '';

      rowsToAppend.push([
        invoiceNoVal,
        extraction.poReference || 'N/A',
        extraction.invoiceDate || 'N/A',
        extraction.dueDate || 'N/A',
        extraction.supplierName || 'N/A',
        extraction.paymentBankAcc || 'N/A',
        extraction.confidence || 'Medium',
        flagsStr,
        item.description || 'N/A',
        item.quantity !== undefined && item.quantity !== null ? String(item.quantity) : 'N/A',
        item.unitPriceSGD !== undefined && item.unitPriceSGD !== null ? String(item.unitPriceSGD) : 'N/A',
        item.lineAmountSGD !== undefined && item.lineAmountSGD !== null ? String(item.lineAmountSGD) : 'N/A'
      ]);
    }
  } else {
    rowsToAppend.push([
      extraction.invoiceNo || 'N/A',
      extraction.poReference || 'N/A',
      extraction.invoiceDate || 'N/A',
      extraction.dueDate || 'N/A',
      extraction.supplierName || 'N/A',
      extraction.paymentBankAcc || 'N/A',
      extraction.confidence || 'Medium',
      flagsStr,
      'N/A',
      'N/A',
      'N/A',
      'N/A'
    ]);
  }

  try {
    // Try appending to target sheet "01_Invoice_Extractions" first
    const rangesToTry = [
      `${TARGET_SHEET_NAME}!A:L`,
      'A:L' // fallback to default sheet if tab name is slightly different
    ];

    let lastError: string | null = null;

    for (const range of rangesToTry) {
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          majorDimension: 'ROWS',
          values: rowsToAppend,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        return {
          success: true,
          updatedRange: data.updates?.updatedRange || range,
          updatedRows: data.updates?.updatedRows || 1,
        };
      } else {
        const errJson = await response.json().catch(() => ({}));
        lastError = errJson.error?.message || `HTTP ${response.status}: ${response.statusText}`;
        console.warn(`Attempt to append to range ${range} failed:`, lastError);
      }
    }

    return {
      success: false,
      error: lastError || 'Failed to append row to Google Sheet.',
    };
  } catch (err: any) {
    console.error('Error appending to Google Sheet:', err);
    return {
      success: false,
      error: err.message || 'Network error while attempting to upload to Google Sheets.',
    };
  }
}
