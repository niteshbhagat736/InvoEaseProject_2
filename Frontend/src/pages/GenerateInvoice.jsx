import React from 'react'
import { useAuth } from "@clerk/clerk-react";

const { getToken } = useAuth();

const GenerateInvoice = async () => {
    const token = await getToken();
    await fetch("http://localhost:5000/api/invoices", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
            clientName: "John Doe",
            items: [{ description: "Web Design", price: 500 }],
        }),
    });
    return (
        <div>

        </div>
    )
}

export default GenerateInvoice
