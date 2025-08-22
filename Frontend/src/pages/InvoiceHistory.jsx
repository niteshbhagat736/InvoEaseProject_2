import React, { useEffect, useState } from "react";
import { useAuth } from "@clerk/clerk-react";

export default function InvoiceHistory() {
  const { getToken } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    (async () => {
      const token = await getToken({ template: "default" });
      const res = await fetch("http://localhost:5000/api/invoices", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setInvoices(data);
    })();
  }, [getToken]);

  // Filter by template name (or any field you want)
  const filteredInvoices = invoices.filter((inv) =>
    filter
      ? (inv.templateId?.name || "").toLowerCase().includes(filter.toLowerCase())
      : true
  );

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Invoice History</h2>
      <input
        type="text"
        placeholder="Filter by template name..."
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="border p-2 rounded mb-4 w-full"
      />
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="border px-4 py-2">Date</th>
            <th className="border px-4 py-2">Template</th>
            <th className="border px-4 py-2">Data</th>
            <th className="border px-4 py-2">PDF</th>
          </tr>
        </thead>
        <tbody>
          {filteredInvoices.map((inv) => (
            <tr key={inv._id}>
              <td className="border px-4 py-2">{new Date(inv.createdAt).toLocaleString()}</td>
              <td className="border px-4 py-2">{inv.templateId?.name}</td>
              <td className="border px-4 py-2">
                <pre className="text-xs">{JSON.stringify(inv.data, null, 2)}</pre>
              </td>
              <td className="border px-4 py-2">
                {inv.pdfUrl ? (
                  <a href={inv.pdfUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">View PDF</a>
                ) : (
                  "Not available"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}