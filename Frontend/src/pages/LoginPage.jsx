import { SignIn } from "@clerk/clerk-react";

export default function LoginPage() {
  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <div className="p-6 bg-white shadow-lg rounded-2xl">
        <SignIn routing="path" path="/login" />
      </div>
    </div>
  );
}
