"use client";

import LoadingPage from "../../components/loading-page";
import { useSession } from "next-auth/react";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { status } = useSession();

  if (status === "loading") {
    return (
      <div className="w-full h-screen flex items-center justify-center p-4">
        <LoadingPage />
      </div>
    );
  }

  return <>{children}</>;
}
