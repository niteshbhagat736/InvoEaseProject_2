import express from "express";
import { requireAuth } from "../middlewares/auth.js";
import mongoose from "mongoose";
import Template from "../models/Template.js";

const router = express.Router();

// Save new template
router.post("/", requireAuth, async (req, res) => {
  try {
    const { name, html, fields } = req.body;
    if (!name || !html) {
      return res.status(400).json({ message: "Name and HTML are required" });
    }

    // Sanitize fields
    const safeFields = (fields || []).map((f) => ({
      name: String(f.name || "").trim().replace(/\s+/g, "_"),
      type: ["text", "number", "date"].includes(f.type) ? f.type : "text",
    }));

    const template = new Template({
      userId: req.auth.userId,
      name: name.trim(),
      html,
      fields: safeFields,
    });

    await template.save();
    res.status(201).json({ _id: template._id });
  } catch (err) {
    console.error("Error saving template:", err);
    res.status(500).json({
      message: "Error saving template",
      error: err.message,
    });
  }
});

// Fetch all templates for user
router.get("/", requireAuth, async (req, res) => {
  try {
    const templates = await Template.find({ userId: req.auth.userId });
    res.json(templates);
  } catch (err) {
    console.error("Error fetching templates:", err);
    res.status(500).json({
      message: "Error fetching templates",
      error: err.message,
    });
  }
});

// Fetch single template by ID
router.get("/:id", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid templateId" });
    }

    const template = await Template.findOne({
      _id: id,
      userId: req.auth.userId,
    });
    if (!template) {
      return res.status(404).json({ message: "Template not found" });
    }

    res.json(template);
  } catch (err) {
    console.error("Error fetching template:", err);
    res.status(500).json({
      message: "Error fetching template",
      error: err.message,
    });
  }
});

export default router;
