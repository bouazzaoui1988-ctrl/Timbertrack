"use client";

import * as React from "react";
import { useUser } from "@/firebase";
import { LoaderCircle, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { ShuttleSheetDocument } from "@/app/(app)/analyses/components/shuttle-sheet-document";
import type { ShuttleSheetReportData } from "@/lib/types";

export default function ShuttleSheetReportPrintPage() {
    const router = useRouter();
    const { user, isUserLoading } = useUser();
    const [reportData, setReportData] = React.useState<ShuttleSheetReportData | null>(null);
    const [isLoading, setIsLoading] = React.useState(true);

    React.useEffect(() => {
        if (!isUserLoading) {
            if (!user) {
                router.push('/login');
            } else {
                try {
                    const dataString = sessionStorage.getItem('shuttleSheetReportData');
                    if (dataString) {
                        const data = JSON.parse(dataString);
                        setReportData(data);
                    } else {
                        console.error("No report data found in session storage.");
                    }
                } catch (error) {
                    console.error("Failed to parse report data from session storage", error);
                } finally {
                    setIsLoading(false);
                }
            }
        }
    }, [isUserLoading, user, router]);

    React.useEffect(() => {
        const handleBeforePrint = () => document.body.classList.add('is-printing');
        const handleAfterPrint = () => document.body.classList.remove('is-printing');

        window.addEventListener('beforeprint', handleBeforePrint);
        window.addEventListener('afterprint', handleAfterPrint);

        return () => {
            window.removeEventListener('beforeprint', handleBeforePrint);
            window.removeEventListener('afterprint', handleAfterPrint);
        };
    }, []);

    if (isLoading || isUserLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-background">
                <LoaderCircle className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }

    if (!reportData || !reportData.fiches || !reportData.conventions || !reportData.exploitants) {
        return (
             <div className="bg-gray-100 min-h-screen p-8">
                 <div className="bg-white p-4 shadow-md text-center">
                    <h1 className="text-lg font-bold text-destructive">Erreur</h1>
                    <p>Les données du rapport n'ont pas pu être chargées.</p>
                    <Button onClick={() => router.back()} className="mt-4">Retour</Button>
                </div>
            </div>
        )
    }

    return (
        <div className="bg-gray-100 min-h-screen">
            <header className="p-4 bg-white shadow-md flex justify-between items-center no-print">
                <h1 className="text-lg font-bold">Aperçu du Bilan Hebdomadaire</h1>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => router.back()}>Retour</Button>
                    <Button onClick={() => window.print()}>
                        <Printer className="mr-2 h-4 w-4" />
                        Imprimer / Enregistrer en PDF
                    </Button>
                </div>
            </header>
            <main className="p-8 print-area">
                <ShuttleSheetDocument {...reportData} />
            </main>
        </div>
    );
}
