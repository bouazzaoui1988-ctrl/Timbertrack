"use client";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import * as React from 'react';

const ADMIN_EMAILS = ["bouazzaoui1988@gmail.com", "bouazzaoui1988@hotmail.com"];

export default function UsersPage() {
  const router = useRouter();

  React.useEffect(() => {
    // Redirect to dashboard, as this page is now deprecated.
    router.push('/dashboard');
  }, [router]);

  return (
    <div className="flex flex-col gap-8">
        <Card>
            <CardHeader>
                <CardTitle>Gestion des utilisateurs</CardTitle>
                <CardDescription>
                    Cette page est en cours de maintenance.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p>Vous allez être redirigé vers le tableau de bord.</p>
            </CardContent>
        </Card>
    </div>
  );
}
