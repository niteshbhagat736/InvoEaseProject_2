import { Routes, Route, Navigate } from "react-router-dom";
import { SignedIn, SignedOut, RedirectToSignIn } from "@clerk/clerk-react";
import LoginPage from "./pages/LoginPage";
import Home from "./pages/Home";
import InvoicePage from "./pages/InvoicePage"

function App() {
  return (
    <Routes>
      {/* Login page */}
      <Route
        path="/login"
        element={
          <>
            <SignedIn>
              <Navigate to="/home" replace />
            </SignedIn>
            <SignedOut>
              <LoginPage />
            </SignedOut>
          </>
        }
      />

      {/* Protected home/dashboard */}
      <Route
        path="/home"
        element={
          <SignedIn>
            <Home />
          </SignedIn>
        }
      />
      <Route
        path="/invoice"
        element={
          <SignedIn>
            <InvoicePage />
          </SignedIn>
        }
      />
      <Route
        path="/home"
        element={<RedirectToSignIn />}
      />

      {/* Default redirect */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
