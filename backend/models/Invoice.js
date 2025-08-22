import mongoose from "mongoose";

const invoiceSchema = new mongoose.Schema({
  userId: { type: String, required: true },  // <-- Fix here!
  templateId: { type: mongoose.Schema.Types.ObjectId, ref: "Template" },
  data: { type: Object, required: true },
  pdfUrl: { type: String },
}, { timestamps: true });

export default mongoose.model("Invoice", invoiceSchema);