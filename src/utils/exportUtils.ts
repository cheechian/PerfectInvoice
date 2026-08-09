import { InvoiceExtraction } from '../types';

/**
 * Formats a single invoice extraction as a Tab-Separated Value (TSV) row
 * matching the columns requested for Google Sheet "01_Invoice_Extractions":
 * Invoice_No | PO_Reference | Invoice_Date | Due_Date | Supplier_Name | Total_Amount | Payment_Bank_Acc | Extraction_Confidence | Review_Flags | Source_File | Description | Quantity | Unit_Price | Line_Amount
 */
export function formatGoogleSheetsRowTSV(ext: InvoiceExtraction, includeHeaders = false): string {
  const flagsStr = ext.reviewFlags && ext.reviewFlags.length > 0 
    ? ext.reviewFlags.join('; ') 
    : 'None';

  const headers = [
    'Invoice_No',
    'PO_Reference',
    'Invoice_Date',
    'Due_Date',
    'Supplier_Name',
    'Payment_Bank_Acc',
    'Extraction_Confidence',
    'Review_Flags',
    'Description',
    'Quantity',
    'Unit_Price_SGD',
    'Line_Amount_SGD'
  ];

  const rows: string[] = [];

  if (ext.lineItems && ext.lineItems.length > 0) {
    for (let i = 0; i < ext.lineItems.length; i++) {
      const item = ext.lineItems[i];
      const invoiceNoVal = i === 0 ? (ext.invoiceNo || 'N/A') : '';

      const fields = [
        invoiceNoVal,
        ext.poReference || 'N/A',
        ext.invoiceDate || 'N/A',
        ext.dueDate || 'N/A',
        ext.supplierName || 'N/A',
        ext.paymentBankAcc || 'N/A',
        ext.confidence || 'Medium',
        flagsStr,
        item.description || 'N/A',
        item.quantity !== undefined && item.quantity !== null ? String(item.quantity) : 'N/A',
        item.unitPriceSGD !== undefined && item.unitPriceSGD !== null ? String(item.unitPriceSGD) : 'N/A',
        item.lineAmountSGD !== undefined && item.lineAmountSGD !== null ? String(item.lineAmountSGD) : 'N/A'
      ];
      rows.push(fields.map(f => String(f).replace(/[\t\n\r]/g, ' ')).join('\t'));
    }
  } else {
    const fields = [
      ext.invoiceNo || 'N/A',
      ext.poReference || 'N/A',
      ext.invoiceDate || 'N/A',
      ext.dueDate || 'N/A',
      ext.supplierName || 'N/A',
      ext.paymentBankAcc || 'N/A',
      ext.confidence || 'Medium',
      flagsStr,
      'N/A',
      'N/A',
      'N/A',
      'N/A'
    ];
    rows.push(fields.map(f => String(f).replace(/[\t\n\r]/g, ' ')).join('\t'));
  }
  
  if (includeHeaders) {
    return [headers.join('\t'), ...rows].join('\n');
  }
  return rows.join('\n');
}

/**
 * Formats line items as TSV
 * Description | Quantity | Unit Price (SGD) | Line Amount (SGD)
 */
export function formatLineItemsTSV(ext: InvoiceExtraction): string {
  const headers = ['Description', 'Quantity', 'Unit Price (SGD)', 'Line Amount (SGD)'];
  const rows = ext.lineItems.map(item => [
    item.description || '',
    item.quantity || '',
    item.unitPriceSGD || '',
    item.lineAmountSGD || ''
  ].map(f => String(f).replace(/[\t\n\r]/g, ' ')).join('\t'));

  return [headers.join('\t'), ...rows].join('\n');
}

/**
 * Generates TSV text with headers for multiple extractions
 */
export function formatBatchTSV(extractions: InvoiceExtraction[]): string {
  const headers = [
    'Invoice_No',
    'PO_Reference',
    'Invoice_Date',
    'Due_Date',
    'Supplier_Name',
    'Payment_Bank_Acc',
    'Extraction_Confidence',
    'Review_Flags',
    'Description',
    'Quantity',
    'Unit_Price_SGD',
    'Line_Amount_SGD'
  ].join('\t');

  const rows = extractions.map(ext => formatGoogleSheetsRowTSV(ext, false));
  return [headers, ...rows].join('\n');
}

/**
 * Copies text to clipboard securely
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    } else {
      // Fallback
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    }
  } catch (err) {
    console.error('Clipboard copy failed:', err);
    return false;
  }
}
