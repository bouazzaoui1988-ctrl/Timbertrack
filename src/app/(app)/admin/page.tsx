"use client";

import * as React from "react";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

export default function AdminPage() {
  const { profile, isUserLoading } = useUser();
  const router = useRouter();

  // Effect to handle redirection if user is not admin
  React.useEffect(() => {
    if (!isUserLoading) {
      if (!profile || profile.role !== 'admin') {
        router.push("/dashboard"); // Redirect to a safe page
      }
    }
  }, [profile, isUserLoading, router]);

  // Show loading state while checking user auth
  if (isUserLoading || !profile || profile.role !== 'admin') {
    return (
      <div className="flex min-h-[50vh] w-full items-center justify-center">
        <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  // This page is deprecated, redirect immediately.
  router.push("/dashboard");
  return (
      <div className="flex min-h-[50vh] w-full items-center justify-center">
        <p>Cette page est obsolète. Redirection...</p>
        <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
}
