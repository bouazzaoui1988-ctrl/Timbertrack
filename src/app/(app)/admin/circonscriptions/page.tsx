"use client";

import * as React from "react";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { Circonscriptions } from "../components/circonscriptions";

export default function CirconscriptionsPage() {
  const { profile, isUserLoading } = useUser();
  const router = useRouter();

  React.useEffect(() => {
    if (!isUserLoading && (!profile || profile.role !== 'admin')) {
      router.push("/dashboard"); 
    }
  }, [profile, isUserLoading, router]);

  if (isUserLoading || !profile || profile.role !== 'admin') {
    return (
      <div className="flex min-h-[50vh] w-full items-center justify-center">
        <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Circonscriptions />
    </div>
  );
}
