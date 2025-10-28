
"use client";

import * as React from "react";
import { useUser } from "@/firebase";
import { LoaderCircle, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { ConventionStatusDocument } from "@/app/(app)/analyses/components/convention-status-document";
import type { ConventionStatusData } from "@/lib/types";
import { useIsClient } from "@/hooks/use-is-client";


export default function ConventionStatusPrintPage() {
    const router = useRouter();
    const { user, isUserLoading } = useUser();
    const isClient = useIsClient();

    const reportData: ConventionStatusData | null = React.useMemo(() => {
        if (!isClient) return null;
         try {
            const dataString = sessionStorage.getItem('conventionStatusReportData');
            return dataString ? JSON.parse(dataString) : null;
        } catch (error) {
            console.error("Failed to parse report data from session storage", error);
            return null;
        }
    }, [isClient]);

    React.useEffect(() => {
        if (!isUserLoading && !user) {
            router.push('/login');
        }
    }, [isUserLoading, user, router]);

    if (!isClient || isUserLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-background">
                <LoaderCircle className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }

    if (!reportData) {
        return (
             <div className="bg-gray-100 min-h-screen p-8">
                 <div className="bg-white p-4 shadow-md text-center">
                    <h1 className="text-lg font-bold text-destructive">Erreur</h1>
                    <p>Les données du rapport n'ont pas pu être chargées. Veuillez réessayer.</p>
                    <Button onClick={() => router.back()} className="mt-4">Retour</Button>
                </div>
            </div>
        )
    }

    return (
        <div className="bg-gray-100 min-h-screen">
            <header className="p-4 bg-white shadow-md flex justify-between items-center no-print">
                <h1 className="text-lg font-bold">Aperçu de la Fiche Signalétique</h1>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => router.back()}>Retour</Button>
                    <Button onClick={() => window.print()}>
                        <Printer className="mr-2 h-4 w-4" />
                        Imprimer / Enregistrer en PDF
                    </Button>
                </div>
            </header>
            <main className="p-8 print-area">
                <div className="printable-area">
                    <ConventionStatusDocument {...reportData} />
                </div>
            </main>
        </div>
    );
}

