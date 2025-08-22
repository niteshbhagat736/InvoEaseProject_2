import mongoose from "mongoose";

const fieldSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ["text", "number", "date"], default: "text" }
});

const templateSchema = new mongoose.Schema({
  userId: { type: String, required: true },  // <-- Fix here!
  name: { type: String, required: true },
  html: { type: String, required: true },
  fields: [fieldSchema],
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Template", templateSchema);