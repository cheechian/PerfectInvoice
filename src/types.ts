export interface LineItem {
  description: string;
  quantity: string | number;
  unitPriceSGD: string | number;
  lineAmountSGD: string | number;
}

export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export interface InvoiceExtraction {
  id: string;
  documentType: string; // e.g. "Supplier Invoice", "Goods Receipt Note", "Statement of Account", "Unknown"
  isAddressedToBoonHuat: boolean;
  recipientDetails: string;
  invoiceNo: string;
  poReference?: string; // e.g. "PO-88120", "PO-4401", or "N/A"
  invoiceDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD or "N/A"
  dueDateCalculationMethod?: 'explicit' | 'calculated_from_terms' | 'none';
  paymentTerms?: string; // e.g., "Net 30", "Net 60", "N/A"
  supplierName: string;
  supplierAddress: string;
  lineItems: LineItem[];
  totalAmountSGD: string | number;
  paymentBankAcc: string;
  paymentInstructions: string;
  specialNotes: string;
  confidence: ConfidenceLevel;
  needsHumanReview: boolean;
  reviewFlags: string[];
  sourceFileName: string;
  extractedAt: string;
  summaryExplanation: string;
  recommendedNextStep: string;
  disclaimer: string;
  uploadedToSheet?: boolean;
  uploadedAt?: string;
  sheetUploadError?: string;
}

export interface SampleDocument {
  id: string;
  title: string;
  supplier: string;
  docType: string;
  badge: string;
  badgeColor: 'green' | 'amber' | 'red';
  description: string;
  sampleText: string;
  mockExtraction: InvoiceExtraction;
}

export interface ExtractionRequestPayload {
  fileName: string;
  mimeType: string;
  fileBase64?: string;
  rawText?: string;
}
