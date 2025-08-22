import { ClerkExpressRequireAuth } from "@clerk/clerk-sdk-node";

// Clerk will automatically validate JWT, and attach `req.auth.userId`
export const requireAuth = ClerkExpressRequireAuth({
  onError: (err, req, res) => {
    console.error("Clerk Auth Error:", err);
    res.status(401).json({ message: "Unauthorized" });
  },
});
