"use client";

import * as React from "react";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { LoaderCircle, Shield } from "lucide-react";
import { Circonscriptions } from "./components/circonscriptions";

// Hardcoded admin emails
const ADMIN_EMAILS = ["bouazzaoui1988@gmail.com", "bouazzaoui1988@hotmail.com"];

export default function AdminPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  // Effect to handle redirection if user is not admin
  React.useEffect(() => {
    if (!isUserLoading) {
      if (!user || !user.email || !ADMIN_EMAILS.includes(user.email)) {
        router.push("/dashboard"); // Redirect to a safe page
      }
    }
  }, [user, isUserLoading, router]);

  // Show loading state while checking user auth
  if (isUserLoading || !user || !user.email || !ADMIN_EMAILS.includes(user.email)) {
    return (
      <div className="flex min-h-[50vh] w-full items-center justify-center">
        <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  // If user is admin, render the page content
  return (
    <div className="flex flex-col gap-8">
       <div className="flex items-center gap-4">
        <Shield className="h-8 w-8 text-primary" />
        <div>
            <h1 className="text-2xl font-bold">Paramètres de l'Application</h1>
            <p className="text-muted-foreground">Gestion des paramètres globaux comme les circonscriptions.</p>
        </div>
      </div>
      <Circonscriptions />
    </div>
  );
}
