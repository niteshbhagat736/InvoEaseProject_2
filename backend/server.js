import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./db/config.js";
import invoiceRoutes from "./routes/invoiceRoutes.js";
import templatesRouter from "./routes/templates.js"

dotenv.config();

// Connect to MongoDB Atlas
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/invoices", invoiceRoutes);
app.use("/api/templates", templatesRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(` Server running on port ${PORT}`));
