import express from "express";
import { requireAuth } from "../middlewares/auth.js";
import puppeteer from "puppeteer";
import Invoice from "../models/Invoice.js";
import Template from "../models/Template.js";
import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
import streamifier from "streamifier";

dotenv.config();

// Configure cloudinary (unchanged)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const router = express.Router();

/**
 * Create a new invoice
 */
router.post("/", requireAuth, async (req, res) => {
  try {
    const { templateId, data } = req.body;
    if (!templateId || !data) {
      return res
        .status(400)
        .json({ message: "templateId and data are required" });
    }

    // Fetch template
    const template = await Template.findOne({
      _id: templateId,
      userId: req.auth.userId,
    });
    if (!template)
      return res.status(404).json({ message: "Template not found" });

    // Fill template HTML
    let filledHtml = template.html;
    template.fields.forEach((field) => {
      const value = data[field.name] || "";
      filledHtml = filledHtml.replace(
        new RegExp(`{{\\s*${field.name}\\s*}}`, "g"),
        value
      );
    });

    // Generate PDF with Puppeteer
    const browser = await puppeteer.launch({ headless: "new" });
    const page = await browser.newPage();
    await page.setContent(filledHtml, { waitUntil: "networkidle0" });
    const pdfBuffer = await page.pdf({ format: "A4" });
    await browser.close();

    // Upload PDF to Cloudinary using streamifier for correct stream type
    const uploadStream = cloudinary.uploader.upload_stream(
      { resource_type: "raw", format: "pdf" },
      async (error, result) => {
        if (error) {
          console.error("Cloudinary upload error:", error);
          return res
            .status(500)
            .json({ message: "Upload failed", error: error.message });
        }

        // Save invoice with Cloudinary URL
        const invoice = new Invoice({
          userId: req.auth.userId,
          templateId: template._id,
          data,
          pdfUrl: result.secure_url,
        });
        await invoice.save();

        return res
          .status(201)
          .json({ pdfUrl: result.secure_url, invoiceId: invoice._id });
      }
    );

    // Correct streaming: use streamifier to convert buffer to readable stream
    streamifier.createReadStream(pdfBuffer).pipe(uploadStream);
  } catch (err) {
    console.error("Error creating invoice:", err);
    res
      .status(500)
      .json({ message: "Error creating invoice", error: err.message });
  }
});

/**
 * Fetch all invoices for the user
 */
router.get("/", requireAuth, async (req, res) => {
  try {
    const invoices = await Invoice.find({
      userId: req.auth.userId,
    }).populate("templateId", "name fields");

    res.json(invoices);
  } catch (err) {
    console.error("Error fetching invoices:", err);
    res.status(500).json({
      message: "Error fetching invoices",
      error: err.message,
    });
  }
});

export default router;