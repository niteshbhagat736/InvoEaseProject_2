import React, { useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import InvoiceHistory from "./InvoiceHistory.jsx";

export default function InvoicePage() {
  const { getToken } = useAuth();

  const [template, setTemplate] = useState([]);
  const [formData, setFormData] = useState({});
  const [pdfUrl, setPdfUrl] = useState(null);
  const [templateId, setTemplateId] = useState(null);
  const [templateName, setTemplateName] = useState("");
  const [loading, setLoading] = useState(false);  // <-- Loader state

  /** ➕ Add new field */
  const addField = () => {
    setTemplate([...template, { name: "", type: "text" }]);
  };

  /** ✏️ Update field name/type */
  const updateField = (index, key, value) => {
    const newTemplate = [...template];
    if (key === "name") {
      // Normalize field name (spaces → underscores)
      newTemplate[index].name = value.replace(/\s+/g, "_");
    } else {
      newTemplate[index][key] = value;
    }
    setTemplate(newTemplate);
  };

  /** 📝 Handle form field input */
  const handleChange = (fieldName, value) => {
    setFormData((prev) => ({ ...prev, [fieldName]: value }));
  };

  /** 💾 Save template */
  const saveTemplate = async () => {
    if (!templateName.trim()) {
      alert("⚠️ Please enter a template name.");
      return;
    }
    if (template.length === 0) {
      alert("⚠️ Please add at least one field.");
      return;
    }

    try {
      const token = await getToken({ template: "default" });

      // Build HTML with placeholders
      let html = "<h1>Invoice</h1>";
      template.forEach((field) => {
        if (field.name.trim()) {
          html += `<p>${field.name}: {{${field.name}}}</p>`;
        }
      });

      const res = await fetch("http://localhost:5000/api/templates", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: templateName.trim(),
          html,
          fields: template,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setTemplateId(data._id);
      alert("✅ Template saved!");
    } catch (err) {
      console.error("Save template failed:", err);
      alert("❌ " + err.message);
    }
  };

  /** 📄 Generate invoice PDF */
  const generateInvoice = async () => {
    if (!templateId) {
      alert("⚠️ Please save a template first!");
      return;
    }

    setLoading(true); // Start loader
    setPdfUrl(null);  // Reset previous PDF

    try {
      const token = await getToken({ template: "default" });
      const res = await fetch("http://localhost:5000/api/invoices", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ templateId, data: formData }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message);
      }

      // Get the Cloudinary URL from response
      const result = await res.json();
      setPdfUrl(result.pdfUrl);

      // If you want to download directly as blob, you could use:
      // const blob = await res.blob();
      // const url = window.URL.createObjectURL(blob);
      // setPdfUrl(url);

    } catch (err) {
      console.error("Invoice generation failed:", err);
      alert("❌ " + err.message);
    } finally {
      setLoading(false); // End loader
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Dynamic Invoice Generator</h1>

      {/* 🔹 Template Builder */}
      <div className="p-4 border rounded-lg bg-gray-50">
        <h2 className="text-lg font-semibold mb-2">Create Template</h2>

        {template.map((field, i) => (
          <div key={i} className="flex space-x-2 mb-2">
            <input
              type="text"
              placeholder="Field Name"
              value={field.name}
              onChange={(e) => updateField(i, "name", e.target.value)}
              className="border p-2 rounded flex-1"
            />
            <select
              value={field.type}
              onChange={(e) => updateField(i, "type", e.target.value)}
              className="border p-2 rounded"
            >
              <option value="text">Text</option>
              <option value="number">Number</option>
              <option value="date">Date</option>
            </select>
          </div>
        ))}

        <button
          onClick={addField}
          className="px-4 py-2 bg-blue-500 text-white rounded"
        >
          ➕ Add Field
        </button>

        <input
          type="text"
          placeholder="Template Name"
          value={templateName}
          onChange={(e) => setTemplateName(e.target.value)}
          className="border p-2 rounded mb-2 w-full mt-3"
        />

        {template.length > 0 && (
          <button
            onClick={saveTemplate}
            className="mt-2 px-4 py-2 bg-indigo-600 text-white rounded"
          >
            💾 Save Template
          </button>
        )}
      </div>

      {/* 🔹 Dynamic Form for Filling Data */}
      {templateId && (
        <div className="p-4 border rounded-lg bg-gray-50">
          <h2 className="text-lg font-semibold mb-2">Fill Data</h2>
          {template.map(
            (field, i) =>
              field.name && (
                <div key={i} className="mb-2">
                  <label className="block text-sm font-medium mb-1">
                    {field.name}
                  </label>
                  <input
                    type={field.type}
                    value={formData[field.name] || ""}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                    className="border p-2 rounded w-full"
                  />
                </div>
              )
          )}

          <button
            onClick={generateInvoice}
            className="mt-3 px-4 py-2 bg-green-600 text-white rounded"
            disabled={loading}
          >
            {loading ? "Generating Invoice..." : "📄 Generate Invoice PDF"}
          </button>
          {loading && (
            <div className="mt-3 flex items-center">
              <span className="loader mr-2"></span>
              <span>Generating PDF, please wait...</span>
            </div>
          )}
        </div>
      )}

      {/* 🔹 PDF Download Link */}
      {pdfUrl && !loading && (
        <div className="mt-4">
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            download="invoice.pdf"
            className="px-4 py-2 bg-purple-600 text-white rounded"
          >
            ⬇️ Download Invoice
          </a>
        </div>
      )}

      <InvoiceHistory />
    </div>
  );
}