import { SampleDocument } from '../types';

export const SAMPLE_DOCUMENTS: SampleDocument[] = [
  {
    id: 'sample-tan-brothers',
    title: 'Tan Brothers Hardware - Clean Invoice',
    supplier: 'Tan Brothers Hardware Trading',
    docType: 'Supplier Invoice',
    badge: 'Net 30 Calculated',
    badgeColor: 'green',
    description: 'Long-term supplier invoice with explicit Net 30 terms. High confidence.',
    sampleText: `INVOICE # TB-2026-8812
Date: 2026-08-01
Supplier: Tan Brothers Hardware Trading
12 Kaki Bukit Industrial Terrace, Singapore 416123
GST Reg No: M2-8819283-Y

Billed To:
Boon Huat Hardware & Supplies Pte Ltd
Block 185 Toa Payoh Lorong 1, #01-320
Singapore 310185

Payment Terms: Net 30 Days

Line Items:
1. M10 x 50mm Stainless Steel Hex Bolts (Box of 100) | Qty: 10 boxes | Unit Price: SGD 28.00 | Total: SGD 280.00
2. Heavy Duty 3/2" PVC Conduit Pipe 3m | Qty: 50 pcs | Unit Price: SGD 12.50 | Total: SGD 625.00
3. Safety Helmets Industrial Grade Blue | Qty: 12 pcs | Unit Price: SGD 18.00 | Total: SGD 216.00

Subtotal: SGD 1,121.00
GST (9%): SGD 100.89
Total Amount Payable: SGD 1,221.89

Payment Instructions:
Bank Name: DBS Bank Ltd
Account Number: 003-902188-1
Remittance Reference: TB-2026-8812

Special Notes:
Goods sold are subject to Tan Brothers standard terms and non-returnable after 7 days.`,
    mockExtraction: {
      id: 'sample-ext-1',
      documentType: 'Supplier Invoice',
      isAddressedToBoonHuat: true,
      recipientDetails: 'Boon Huat Hardware & Supplies Pte Ltd (Block 185 Toa Payoh Lorong 1, #01-320, Singapore 310185)',
      invoiceNo: 'TB-2026-8812',
      poReference: 'PO-8812',
      invoiceDate: '2026-08-01',
      dueDate: '2026-08-31',
      dueDateCalculationMethod: 'calculated_from_terms',
      paymentTerms: 'Net 30 Days',
      supplierName: 'Tan Brothers Hardware Trading',
      supplierAddress: '12 Kaki Bukit Industrial Terrace, Singapore 416123',
      lineItems: [
        { description: 'M10 x 50mm Stainless Steel Hex Bolts (Box of 100)', quantity: '10 boxes', unitPriceSGD: '28.00', lineAmountSGD: '280.00' },
        { description: 'Heavy Duty 3/2" PVC Conduit Pipe 3m', quantity: '50 pcs', unitPriceSGD: '12.50', lineAmountSGD: '625.00' },
        { description: 'Safety Helmets Industrial Grade Blue', quantity: '12 pcs', unitPriceSGD: '18.00', lineAmountSGD: '216.00' }
      ],
      totalAmountSGD: '1,221.89',
      paymentBankAcc: 'DBS Bank Ltd 003-902188-1',
      paymentInstructions: 'DBS Bank Ltd | Acc: 003-902188-1 | Ref: TB-2026-8812',
      specialNotes: 'Goods sold are subject to Tan Brothers standard terms and non-returnable after 7 days. GST Reg No: M2-8819283-Y.',
      confidence: 'High',
      needsHumanReview: false,
      reviewFlags: ['Calculated due date based on explicit Net 30 terms (2026-08-01 + 30 days = 2026-08-31)'],
      sourceFileName: 'Tan_Brothers_Invoice_TB-2026-8812.pdf',
      extractedAt: new Date().toISOString(),
      summaryExplanation: `This invoice from Tan Brothers Hardware Trading was extracted with high confidence. The document is clearly addressed to Boon Huat Hardware & Supplies Pte Ltd in Toa Payoh. All line items, unit prices, GST, and payment bank account details match accurately.\n\nNote that while no explicit due date date was printed, Net 30 payment terms were stated, so the due date has been calculated as 2026-08-31. No critical red flags were detected.`,
      recommendedNextStep: `Review the flagged items above. Once verified, copy the data to the google sheet https://docs.google.com/spreadsheets/d/1nhFLSlPBOF76K9swUPJtBV4GeO3sVZPY7G4v7N9OO2w/edit?gid=402516533#gid=402516533`,
      disclaimer: `This AI extraction is a helpful assistant only. It can make mistakes on complex layouts or poor-quality scans. Madam Lim must personally verify all key figures (especially amounts, quantities, and dates) before any payment processing or matching. This keeps you in control and protects the business.`
    }
  },
  {
    id: 'sample-nkhs',
    title: 'NKHS Industrial - Explicit Due Date',
    supplier: 'NKHS Industrial Supplies Pte Ltd',
    docType: 'Supplier Invoice',
    badge: 'High Confidence',
    badgeColor: 'green',
    description: 'Newer supplier with explicit due date and breakdown for Makita tools.',
    sampleText: `TAX INVOICE
Invoice No: NKHS-90412
Invoice Date: 2026-07-28
Due Date: 2026-08-15

SUPPLIER:
NKHS Industrial Supplies Pte Ltd
8 Tuas Ave 3, Singapore 639402
Tel: +65 6861 9900

BILL TO:
Boon Huat Hardware & Supplies Pte Ltd
Toa Payoh Central Branch
Singapore 310185

DESCRIPTION | QTY | UNIT PRICE (SGD) | AMOUNT (SGD)
Makita 18V Cordless Angle Grinder GA4030 | 4 units | 185.00 | 740.00
Bosch 13mm Masonry Drill Bit Set (10-pc) | 10 sets | 32.00 | 320.00
WD-40 Multi-Use Spray 400ml | 24 cans | 7.50 | 180.00

TOTAL NET: SGD 1,240.00
9% GST: SGD 111.60
TOTAL PAYABLE: SGD 1,351.60

PAYMENT DETAILS:
Bank: UOB (United Overseas Bank)
Account Name: NKHS Industrial Supplies Pte Ltd
Account No: 341-309-882-0
PayNow UEN: 201812345N

Terms: Goods once received in good condition cannot be returned.`,
    mockExtraction: {
      id: 'sample-ext-2',
      documentType: 'Supplier Invoice',
      isAddressedToBoonHuat: true,
      recipientDetails: 'Boon Huat Hardware & Supplies Pte Ltd (Toa Payoh Central Branch)',
      invoiceNo: 'NKHS-90412',
      poReference: 'PO-9041',
      invoiceDate: '2026-07-28',
      dueDate: '2026-08-15',
      dueDateCalculationMethod: 'explicit',
      paymentTerms: 'Explicit Due Date: 2026-08-15',
      supplierName: 'NKHS Industrial Supplies Pte Ltd',
      supplierAddress: '8 Tuas Ave 3, Singapore 639402',
      lineItems: [
        { description: 'Makita 18V Cordless Angle Grinder GA4030', quantity: '4 units', unitPriceSGD: '185.00', lineAmountSGD: '740.00' },
        { description: 'Bosch 13mm Masonry Drill Bit Set (10-pc)', quantity: '10 sets', unitPriceSGD: '32.00', lineAmountSGD: '320.00' },
        { description: 'WD-40 Multi-Use Spray 400ml', quantity: '24 cans', unitPriceSGD: '7.50', lineAmountSGD: '180.00' }
      ],
      totalAmountSGD: '1,351.60',
      paymentBankAcc: 'UOB 341-309-882-0',
      paymentInstructions: 'UOB Acc: 341-309-882-0 | PayNow UEN: 201812345N',
      specialNotes: 'Goods once received in good condition cannot be returned.',
      confidence: 'High',
      needsHumanReview: false,
      reviewFlags: [],
      sourceFileName: 'NKHS_Tax_Invoice_NKHS-90412.png',
      extractedAt: new Date().toISOString(),
      summaryExplanation: `All figures from NKHS Industrial Supplies Pte Ltd were extracted cleanly with high confidence. The document explicitly includes a clear due date of 2026-08-15 and is correctly addressed to Boon Huat Hardware's Toa Payoh Central branch.\n\nLine items and sum calculations fully reconcile with total payable SGD 1,351.60.`,
      recommendedNextStep: `Review the flagged items above. Once verified, copy the data to the google sheet https://docs.google.com/spreadsheets/d/1nhFLSlPBOF76K9swUPJtBV4GeO3sVZPY7G4v7N9OO2w/edit?gid=402516533#gid=402516533`,
      disclaimer: `This AI extraction is a helpful assistant only. It can make mistakes on complex layouts or poor-quality scans. Madam Lim must personally verify all key figures (especially amounts, quantities, and dates) before any payment processing or matching. This keeps you in control and protects the business.`
    }
  },
  {
    id: 'sample-seng-lee',
    title: 'Seng Lee Hardware - Missing Due Date & Terms',
    supplier: 'Seng Lee Hardware Supplies',
    docType: 'Supplier Invoice',
    badge: 'Needs Review (No Due Date)',
    badgeColor: 'amber',
    description: 'Invoice with missing due date and missing payment terms. Requires Madam Lim review.',
    sampleText: `INVOICE
No: SL-4412
Date: 02/08/2026

Vendor: Seng Lee Hardware Supplies
Block 3022 Ubi Ave 1 #01-22, Singapore 408715

Purchaser:
Boon Huat Hardware & Supplies Pte Ltd
Toa Payoh, Singapore

ITEM DESCRIPTION | QTY | PRICE | TOTAL
Heavy Duty Galvanized Wire Netting 1/2" (Roll) | 5 | 85.00 | 425.00
Brass Gate Valve 1" | 20 | 14.20 | 284.00

TOTAL: SGD 709.00

(Note: Please pay via cheque to "Seng Lee Hardware Supplies" or OCBC Current Acc 501-8829-01)`,
    mockExtraction: {
      id: 'sample-ext-3',
      documentType: 'Supplier Invoice',
      isAddressedToBoonHuat: true,
      recipientDetails: 'Boon Huat Hardware & Supplies Pte Ltd (Toa Payoh, Singapore)',
      invoiceNo: 'SL-4412',
      poReference: 'N/A',
      invoiceDate: '2026-08-02',
      dueDate: 'N/A',
      dueDateCalculationMethod: 'none',
      paymentTerms: 'N/A',
      supplierName: 'Seng Lee Hardware Supplies',
      supplierAddress: 'Block 3022 Ubi Ave 1 #01-22, Singapore 408715',
      lineItems: [
        { description: 'Heavy Duty Galvanized Wire Netting 1/2" (Roll)', quantity: '5', unitPriceSGD: '85.00', lineAmountSGD: '425.00' },
        { description: 'Brass Gate Valve 1"', quantity: '20', unitPriceSGD: '14.20', lineAmountSGD: '284.00' }
      ],
      totalAmountSGD: '709.00',
      paymentBankAcc: 'OCBC 501-8829-01',
      paymentInstructions: 'Cheque payable to "Seng Lee Hardware Supplies" or OCBC Acc: 501-8829-01',
      specialNotes: 'N/A',
      confidence: 'Medium',
      needsHumanReview: true,
      reviewFlags: [
        'Missing Due Date & Payment Terms: No explicit due date or credit terms (e.g., Net 30) were provided. Marked as N/A as mandated.',
        'Date standardized from 02/08/2026 to YYYY-MM-DD format (2026-08-02)'
      ],
      sourceFileName: 'Seng_Lee_Invoice_SL4412.pdf',
      extractedAt: new Date().toISOString(),
      summaryExplanation: `Most invoice fields for Seng Lee Hardware Supplies were extracted cleanly. However, this transaction requires Madam Lim's review because neither an explicit due date nor standard credit terms (like Net 30 or COD) were stated on the document.\n\nPer extraction rules, the Due Date is marked as N/A and flagged for manual review. Madam Lim should verify payment terms directly with Seng Lee before scheduling payment.`,
      recommendedNextStep: `Review the flagged items above. Once verified, copy the data to the google sheet https://docs.google.com/spreadsheets/d/1nhFLSlPBOF76K9swUPJtBV4GeO3sVZPY7G4v7N9OO2w/edit?gid=402516533#gid=402516533`,
      disclaimer: `This AI extraction is a helpful assistant only. It can make mistakes on complex layouts or poor-quality scans. Madam Lim must personally verify all key figures (especially amounts, quantities, and dates) before any payment processing or matching. This keeps you in control and protects the business.`
    }
  },
  {
    id: 'sample-unknown-doc',
    title: 'Guan Hoe Transport - Delivery Docket (Unknown Type)',
    supplier: 'Guan Hoe Transport Services',
    docType: 'Unknown',
    badge: 'Unknown Doc Type Flagged',
    badgeColor: 'red',
    description: 'Delivery slip missing pricing & invoice number. Unclassified document type.',
    sampleText: `GUAN HOE TRANSPORT SERVICES
Delivery Note / Delivery Docket
Docket No: GH-90112
Date: 03-Aug-2026

Delivered To:
Boon Huat Hardware & Supplies Pte Ltd
Toa Payoh Lor 1 #01-320

Items Handed Over:
- 10 Pallets Cement Bags (Tasek Brand)
- 4 Bundles Deformed Steel Bars 12mm

Received in Good Order By: ____________ (Stamp & Sign)

NO PRICES INCLUDED. THIS IS NOT AN INVOICE.`,
    mockExtraction: {
      id: 'sample-ext-4',
      documentType: 'Unknown',
      isAddressedToBoonHuat: true,
      recipientDetails: 'Boon Huat Hardware & Supplies Pte Ltd (Toa Payoh Lor 1 #01-320)',
      invoiceNo: 'GH-90112 (Delivery Docket No)',
      poReference: 'N/A',
      invoiceDate: '2026-08-03',
      dueDate: 'N/A',
      dueDateCalculationMethod: 'none',
      paymentTerms: 'N/A',
      supplierName: 'Guan Hoe Transport Services',
      supplierAddress: 'N/A',
      lineItems: [
        { description: 'Pallets Cement Bags (Tasek Brand)', quantity: '10 pallets', unitPriceSGD: 'N/A', lineAmountSGD: 'N/A' },
        { description: 'Bundles Deformed Steel Bars 12mm', quantity: '4 bundles', unitPriceSGD: 'N/A', lineAmountSGD: 'N/A' }
      ],
      totalAmountSGD: 'N/A',
      paymentBankAcc: 'N/A',
      paymentInstructions: 'N/A',
      specialNotes: 'Document explicitly states: "NO PRICES INCLUDED. THIS IS NOT AN INVOICE."',
      confidence: 'Low',
      needsHumanReview: true,
      reviewFlags: [
        'Document Type UNKNOWN: This appears to be a Delivery Note or Transport Docket, not a payable Supplier Invoice.',
        'Missing Total Payable Amount: No pricing or financial figures exist on this document.',
        'Requires Madam Lim to personally update or key in once official tax invoice is received.'
      ],
      sourceFileName: 'Guan_Hoe_Delivery_Docket_GH90112.jpg',
      extractedAt: new Date().toISOString(),
      summaryExplanation: `This document cannot be classified as a valid Supplier Invoice; it appears to be a delivery note/docket from Guan Hoe Transport Services with no financial pricing. \n\nPer strict instructions, this transaction has been classified as "Unknown", marked as Low confidence, and flagged for Madam Lim's review so she can verify whether the corresponding tax invoice is available.`,
      recommendedNextStep: `Review the flagged items above. Once verified, copy the data to the google sheet https://docs.google.com/spreadsheets/d/1nhFLSlPBOF76K9swUPJtBV4GeO3sVZPY7G4v7N9OO2w/edit?gid=402516533#gid=402516533`,
      disclaimer: `This AI extraction is a helpful assistant only. It can make mistakes on complex layouts or poor-quality scans. Madam Lim must personally verify all key figures (especially amounts, quantities, and dates) before any payment processing or matching. This keeps you in control and protects the business.`
    }
  },
  {
    id: 'sample-wrong-recipient',
    title: 'City Steel - Wrong Recipient Mismatch',
    supplier: 'City Steel Industries Pte Ltd',
    docType: 'Supplier Invoice',
    badge: 'Recipient Mismatch Flagged',
    badgeColor: 'red',
    description: 'Invoice addressed to Pioneer Building Contractors, NOT Boon Huat Hardware.',
    sampleText: `CITY STEEL INDUSTRIES PTE LTD
Tax Invoice No: CS-3021
Date: 2026-07-30
Due Date: 2026-08-30

BILLED TO:
Pioneer Building Contractors Pte Ltd
50 Jurong East St 12 #04-01
Singapore 609601

Delivered Site: Boon Huat Hardware Toa Payoh Drop-off

Line Items:
1. Structural Steel I-Beam 200x200 6m | Qty: 2 lengths | Unit Price: SGD 450.00 | Total: SGD 900.00
2. Steel Mesh A6 (2.4m x 4.8m) | Qty: 10 sheets | Unit Price: SGD 65.00 | Total: SGD 650.00

Subtotal: SGD 1,550.00
GST 9%: SGD 139.50
Total: SGD 1,689.50

Payment Bank: DBS Current 012-99012-3`,
    mockExtraction: {
      id: 'sample-ext-5',
      documentType: 'Supplier Invoice',
      isAddressedToBoonHuat: false,
      recipientDetails: 'Pioneer Building Contractors Pte Ltd (50 Jurong East St 12 #04-01, Singapore 609601)',
      invoiceNo: 'CS-3021',
      poReference: 'PO-3021',
      invoiceDate: '2026-07-30',
      dueDate: '2026-08-30',
      dueDateCalculationMethod: 'explicit',
      paymentTerms: 'Explicit Due Date: 2026-08-30',
      supplierName: 'City Steel Industries Pte Ltd',
      supplierAddress: 'Singapore',
      lineItems: [
        { description: 'Structural Steel I-Beam 200x200 6m', quantity: '2 lengths', unitPriceSGD: '450.00', lineAmountSGD: '900.00' },
        { description: 'Steel Mesh A6 (2.4m x 4.8m)', quantity: '10 sheets', unitPriceSGD: '65.00', lineAmountSGD: '650.00' }
      ],
      totalAmountSGD: '1,689.50',
      paymentBankAcc: 'DBS 012-99012-3',
      paymentInstructions: 'DBS Current Acc: 012-99012-3',
      specialNotes: 'Delivered site notes Boon Huat Hardware Toa Payoh Drop-off',
      confidence: 'Medium',
      needsHumanReview: true,
      reviewFlags: [
        'RECIPIENT MISMATCH WARNING: Document is billed to "Pioneer Building Contractors Pte Ltd" and NOT directly addressed to Boon Huat Hardware & Supplies Pte Ltd.',
        'Requires Madam Lim verification before processing payment to avoid paying third-party invoices.'
      ],
      sourceFileName: 'City_Steel_Invoice_CS3021.pdf',
      extractedAt: new Date().toISOString(),
      summaryExplanation: `A major recipient mismatch flag was raised for this City Steel invoice. Although the delivery site notes mention Boon Huat Hardware's drop-off, the primary "Billed To" entity is Pioneer Building Contractors Pte Ltd.\n\nMadam Lim must review this immediately to ensure Boon Huat Hardware does not mistakenly settle an invoice billed to an external contractor.`,
      recommendedNextStep: `Review the flagged items above. Once verified, copy the data to the google sheet https://docs.google.com/spreadsheets/d/1nhFLSlPBOF76K9swUPJtBV4GeO3sVZPY7G4v7N9OO2w/edit?gid=402516533#gid=402516533`,
      disclaimer: `This AI extraction is a helpful assistant only. It can make mistakes on complex layouts or poor-quality scans. Madam Lim must personally verify all key figures (especially amounts, quantities, and dates) before any payment processing or matching. This keeps you in control and protects the business.`
    }
  }
];
