import { UserButton } from "@clerk/clerk-react";

export default function Home() {
  return (
    <div className="p-10">
      <h1 className="text-2xl font-bold">Welcome to Dashboard 🎉</h1>
      <UserButton afterSignOutUrl="/login" />
    </div>
  );
}
