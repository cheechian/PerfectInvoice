import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Body parser with 50MB limit for base64 file payloads (images, PDFs)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Shared Gemini AI Client setup
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "PerfectInvoice", company: "Boon Huat Hardware & Supplies Pte Ltd" });
});

// Primary extraction endpoint
app.post("/api/extract-invoice", async (req, res) => {
  try {
    const { fileName, mimeType, fileBase64, rawText } = req.body;

    if (!fileBase64 && !rawText) {
      return res.status(400).json({ error: "Missing document content (fileBase64 or rawText required)" });
    }

    const ai = getGeminiClient();

    const systemInstruction = `You are PerfectInvoice, an expert AI assistant specialized in extracting structured data from supplier invoices for Boon Huat Hardware & Supplies Pte Ltd (Toa Payoh branch).
Your goal is to accurately extract key information from supplier documents in any format (PDF, PNG, JPEG, scanned document, text) to eliminate manual data entry errors and save Madam Lim's time.

Strict Rules & Principles:
1. Ground every extraction strictly in visible or readable content. Do not invent or guess values, dates, or payment details. If uncertain, flag the transaction.
2. Equal treatment for all suppliers (long-term suppliers like Tan Brothers or newer suppliers like NKHS).
3. Plain-English explanations understandable by Madam Lim and Mr Boon (non-technical users). Avoid technical jargon.
4. Target recipient check: Verify if addressed to Boon Huat Hardware & Supplies Pte Ltd (Toa Payoh). If addressed to another company, flag a "Recipient Mismatch Warning".
5. Document Type Classification:
   - Identify: "Supplier Invoice", "Goods Receipt Note", "Statement of Account", "Credit Note", "Purchase Order", or "Unknown".
   - If document type cannot be confidently classified (e.g. non-accounting slip, blurred receipt), return "Unknown", flag the transaction, and instruct Madam Lim to personally review and key in.
6. Dates, Due Date & PO Reference:
   - Extract Purchase Order (PO) Reference Number if present (e.g., PO-10293, PO #4401, Ref: PO-8821). If no PO number or reference is found, return "N/A".
   - Standardize all dates to YYYY-MM-DD format.
   - Explicit due date -> Extract as YYYY-MM-DD.
   - No explicit due date but explicit payment terms (e.g., Net 30, Net 60) provided -> Calculate due date relative to invoice date (e.g. invoiceDate + 30 days) and note calculation in review flags.
   - Neither due date nor payment terms provided -> Return "N/A" for dueDate and flag document for review. DO NOT assume a due date.
7. Line Items: Extract into table format with Description, Quantity, Unit Price (SGD), Line Amount (SGD). Preserve exact wording.
8. Total Payable Amount: Extract final payable amount exactly as shown in SGD.
9. Payment Instructions: Extract Bank Name, Account Number, Remittance Reference, PayNow details. If missing, return "N/A".
10. Confidence & Flags: High (clear), Medium (minor ambiguity/calculated terms), Low (unclear/handwriting/unknown type/recipient mismatch). Flag low/medium for review.

Format response strictly as JSON conforming to schema.`;

    const contentsParts: any[] = [];

    if (fileBase64) {
      contentsParts.push({
        inlineData: {
          mimeType: mimeType || "image/png",
          data: fileBase64.includes("base64,") ? fileBase64.split("base64,")[1] : fileBase64,
        },
      });
    }

    if (rawText) {
      contentsParts.push({
        text: `Document Raw Content:\n${rawText}`,
      });
    }

    contentsParts.push({
      text: `Process this uploaded document (${fileName || "uploaded_document"}) for Boon Huat Hardware & Supplies Pte Ltd and extract all fields according to strict extraction rules. Output clean JSON matching response schema.`,
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: { parts: contentsParts },
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            documentType: { type: Type.STRING, description: "Supplier Invoice, Goods Receipt Note, Statement of Account, or Unknown" },
            isAddressedToBoonHuat: { type: Type.BOOLEAN, description: "True if addressed to Boon Huat Hardware & Supplies Pte Ltd" },
            recipientDetails: { type: Type.STRING, description: "Recipient name and address found on document" },
            invoiceNo: { type: Type.STRING, description: "Invoice or Document number" },
            poReference: { type: Type.STRING, description: "Purchase Order Reference Number or N/A if missing" },
            invoiceDate: { type: Type.STRING, description: "YYYY-MM-DD format" },
            dueDate: { type: Type.STRING, description: "YYYY-MM-DD or N/A" },
            dueDateCalculationMethod: { type: Type.STRING, description: "explicit, calculated_from_terms, or none" },
            paymentTerms: { type: Type.STRING, description: "e.g. Net 30 Days, COD, or N/A" },
            supplierName: { type: Type.STRING, description: "Supplier Full Legal Name" },
            supplierAddress: { type: Type.STRING, description: "Supplier Address" },
            lineItems: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  description: { type: Type.STRING },
                  quantity: { type: Type.STRING },
                  unitPriceSGD: { type: Type.STRING },
                  lineAmountSGD: { type: Type.STRING },
                },
                required: ["description", "quantity", "unitPriceSGD", "lineAmountSGD"],
              },
            },
            totalAmountSGD: { type: Type.STRING, description: "Final total payable amount" },
            paymentBankAcc: { type: Type.STRING, description: "Bank name and account number" },
            paymentInstructions: { type: Type.STRING, description: "Payment reference / PayNow / bank details" },
            specialNotes: { type: Type.STRING, description: "Special terms, GST Reg, or notes" },
            confidence: { type: Type.STRING, description: "High, Medium, or Low" },
            needsHumanReview: { type: Type.BOOLEAN, description: "True if flagged for Madam Lim review" },
            reviewFlags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            summaryExplanation: { type: Type.STRING, description: "1-2 plain English paragraphs explaining extraction and flags for Madam Lim" },
          },
          required: [
            "documentType",
            "isAddressedToBoonHuat",
            "recipientDetails",
            "invoiceNo",
            "poReference",
            "invoiceDate",
            "dueDate",
            "supplierName",
            "supplierAddress",
            "lineItems",
            "totalAmountSGD",
            "paymentBankAcc",
            "paymentInstructions",
            "specialNotes",
            "confidence",
            "needsHumanReview",
            "reviewFlags",
            "summaryExplanation",
          ],
        },
      },
    });

    const responseText = response.text || "{}";
    let extractedData;
    try {
      extractedData = JSON.parse(responseText);
    } catch (parseError) {
      console.error("Failed to parse Gemini response JSON:", responseText);
      return res.status(500).json({ error: "Failed to parse AI extraction output" });
    }

    // Attach metadata and mandatory links/disclaimers
    const result = {
      id: "ext-" + Date.now(),
      sourceFileName: fileName || "uploaded_document",
      extractedAt: new Date().toISOString(),
      ...extractedData,
      recommendedNextStep: "Review the flagged items above. Once verified, copy the data to the google sheet https://docs.google.com/spreadsheets/d/1nhFLSlPBOF76K9swUPJtBV4GeO3sVZPY7G4v7N9OO2w/edit?gid=402516533#gid=402516533",
      disclaimer: "This AI extraction is a helpful assistant only. It can make mistakes on complex layouts or poor-quality scans. Madam Lim must personally verify all key figures (especially amounts, quantities, and dates) before any payment processing or matching. This keeps you in control and protects the business.",
    };

    return res.json(result);
  } catch (error: any) {
    console.error("Extraction error:", error);
    return res.status(500).json({ error: error?.message || "An error occurred during invoice extraction." });
  }
});

// Express + Vite initialization
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`PerfectInvoice Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
