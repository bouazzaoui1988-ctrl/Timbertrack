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
    const [isLoading, setIsLoading] = React.useState(true);

    React.useEffect(() => {
        if (!isUserLoading && !user) {
            router.push('/login');
            return;
        }

        if (user) {
            try {
                const storedData = sessionStorage.getItem("shuttleSheetReportData");
                if (storedData) {
                    const parsedData = JSON.parse(storedData) as ShuttleSheetReportData;

                    // Re-enrich data since functions can't be stored in JSON
                    parsedData.fiches.forEach(fiche => {
                        const convention = parsedData.conventions?.find(c => c.id === fiche.conventionId);
                        fiche.conventionName = convention?.name;
                        fiche.dateConvention = convention?.dateConvention;
                        fiche.exploitantName = parsedData.exploitants?.find(e => e.id === convention?.exploitantId)?.name;
                        fiche.lotDetails = fiche.volumes.map(v => parsedData.lots.find(l => l.id === v.lotId)).filter(Boolean) as any[];
                    });
                    
                    setReportData(parsedData);
                }
            } catch (error) {
                console.error("Failed to parse report data from sessionStorage", error);
            } finally {
                setIsLoading(false);
            }
        }
    }, [isUserLoading, user, router]);

    if (isLoading || isUserLoading) {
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
                    <Button variant="outline" onClick={() => router.back()}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Retour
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
