"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/firebase";
import { LoaderCircle, Printer, ArrowLeft } from "lucide-react";
import { ShuttleSheetDocument } from "@/app/(app)/analyses/components/shuttle-sheet-document";
import type { ShuttleSheetReportData } from "@/lib/types";
import { Button } from "@/components/ui/button";

export default function ShuttleSheetPrintPage() {
    const router = useRouter();
    const { user, isUserLoading } = useUser();
    const [reportData, setReportData] = React.useState<ShuttleSheetReportData | null>(null);
    const [isLoadingData, setIsLoadingData] = React.useState(true);

    React.useEffect(() => {
        // Wait until Firebase has checked the auth state.
        if (isUserLoading) {
            return; // Do nothing while auth is loading.
        }

        // If auth is loaded and there's no user, then redirect.
        if (!user) {
            router.push('/login');
            return;
        }

        // If we have a user, proceed to load data from sessionStorage.
        try {
            const storedData = sessionStorage.getItem("shuttleSheetReportData");
            if (storedData) {
                const parsedData = JSON.parse(storedData) as ShuttleSheetReportData;

                // Re-enrich data since functions can't be stored in JSON
                if (parsedData.fiches && parsedData.conventions && parsedData.exploitants && parsedData.lots) {
                    parsedData.fiches.forEach(fiche => {
                        const convention = parsedData.conventions!.find(c => c.id === fiche.conventionId);
                        fiche.conventionName = convention?.name;
                        fiche.dateConvention = convention?.dateConvention;
                        fiche.exploitantName = parsedData.exploitants!.find(e => e.id === convention?.exploitantId)?.name;
                        fiche.lotDetails = fiche.volumes.map(v => parsedData.lots.find(l => l.id === v.lotId)).filter(Boolean) as any[];
                    });
                }
                
                setReportData(parsedData);
            }
        } catch (error) {
            console.error("Failed to parse report data from sessionStorage", error);
        } finally {
            setIsLoadingData(false);
        }
    }, [isUserLoading, user, router]);

    if (isLoadingData || isUserLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-background">
                <LoaderCircle className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }
    
    if (!reportData) {
        return (
             <div className="flex h-screen w-full flex-col items-center justify-center bg-background gap-4">
                <p className="text-lg text-destructive">Impossible de charger les données du rapport.</p>
                <Button onClick={() => window.close()}>Fermer l'onglet</Button>
            </div>
        )
    }

    return (
        <div className="bg-gray-100 min-h-screen">
             <header className="p-4 bg-white shadow-md flex justify-between items-center no-print">
                 <h1 className="text-lg font-bold">Aperçu du Bilan Hebdomadaire</h1>
                 <div className="flex gap-2">
                    <Button variant="outline" onClick={() => window.close()}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Fermer
                    </Button>
                    <Button onClick={() => window.print()}>
                        <Printer className="mr-2 h-4 w-4" />
                        Imprimer
                    </Button>
                 </div>
            </header>
            <main className="p-4 md:p-8 print-area">
                <div className="bg-white shadow-lg p-2 md:p-4 printable-area">
                     <ShuttleSheetDocument {...reportData} />
                </div>
            </main>
        </div>
    );
}
