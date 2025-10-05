"use client"

import * as React from "react"
import { useFirestore } from "@/firebase"
import { collection, getDocs, query } from "firebase/firestore"
import type { Convention, Exploitant, FicheNavette, Lot } from "@/lib/types"
import { LoaderCircle, Printer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { ShuttleSheetDocument } from "@/app/(app)/analyses/components/shuttle-sheet-document"
import { addWeeks, endOfWeek, format, getYear, startOfYear, startOfWeek } from "date-fns"

export default function ShuttleSheetPrintPage({ params }: { params: { year: string; week: string } }) {
    const firestore = useFirestore()
    const router = useRouter()
    const resolvedParams = React.use(params)
    const { year, week } = resolvedParams;

    const [isLoading, setIsLoading] = React.useState(true);
    const [reportData, setReportData] = React.useState<any>(null);


    React.useEffect(() => {
        const fetchAndGenerateReport = async () => {
            if (!firestore || !year || !week) return;
            setIsLoading(true);

            // Fetch all required data
            const conventionsQuery = query(collection(firestore, 'conventions'));
            const exploitantsQuery = query(collection(firestore, 'exploitants'));
            
            const [conventionsSnap, exploitantsSnap] = await Promise.all([
                getDocs(conventionsQuery),
                getDocs(exploitantsQuery)
            ]);

            const conventionsData = conventionsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Convention));
            const exploitantsData = exploitantsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Exploitant));

            let allFiches: FicheNavette[] = [];
            let allLots: Lot[] = [];

            if (conventionsData.length > 0) {
                 const fichesPromises = conventionsData.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'realisations'))));
                 const lotsPromises = conventionsData.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'lots'))));
                
                 const [fichesSnapshots, lotsSnapshots] = await Promise.all([
                    Promise.all(fichesPromises),
                    Promise.all(lotsPromises),
                 ]);

                const fetchedLots = lotsSnapshots.flatMap((snap, index) => snap.docs.map(doc => ({ id: doc.id, conventionId: conventionsData[index].id, ...doc.data() } as Lot)));
                allLots = fetchedLots;

                const fetchedFiches = fichesSnapshots.flatMap((snap, index) => snap.docs.map(doc => {
                    const convention = conventionsData[index];
                    const exploitant = exploitantsData.find(e => e.id === convention.exploitantId);
                    const ficheLots = (doc.data().volumes as any[]).map(v => fetchedLots.find(l => l.id === v.lotId)).filter(Boolean) as Lot[];
                    
                    return { 
                        id: doc.id, 
                        conventionId: convention.id, 
                        ...doc.data(),
                        exploitantName: exploitant?.name || 'Inconnu',
                        lotDetails: ficheLots,
                        conventionName: convention.name,
                        dateConvention: convention.dateConvention
                    } as FicheNavette
                }));
                allFiches = fetchedFiches;
            }

            // Generate report data logic
            const getWeekDateRange = (year: number, weekNum: number) => {
                const firstDayOfYear = startOfYear(new Date(year, 0, 1));
                const targetDay = addWeeks(firstDayOfYear, weekNum - 1);
                const from = startOfWeek(targetDay, { weekStartsOn: 0 }); // Sunday
                const to = endOfWeek(targetDay, { weekStartsOn: 0 }); // Saturday
                return { from, to };
            };

            const { from, to } = getWeekDateRange(parseInt(year), parseInt(week));

            const filteredFiches = allFiches
                .filter(fiche => {
                    const ficheDate = new Date(fiche.date);
                    const userTimezoneOffset = ficheDate.getTimezoneOffset() * 60000;
                    const adjustedFicheDate = new Date(ficheDate.getTime() + userTimezoneOffset);
                    return adjustedFicheDate >= from && adjustedFicheDate <= to;
                })
                .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            
            const allVolumes = filteredFiches.flatMap(f => f.volumes);
            const totals = allVolumes.reduce((acc, lot) => {
                acc.volumeBoisOeuvreM3 += lot.volumeBoisOeuvreM3 || 0;
                acc.volumeBoisIndustrieM3 += lot.volumeBoisIndustrieM3 || 0;
                acc.volumeBoisChauffageStere += lot.volumeBoisChauffageStere || 0;
                acc.nombrePerches += lot.nombrePerches || 0;
                acc.nombrePerchettes += lot.nombrePerchettes || 0;
                return acc;
            }, { volumeBoisOeuvreM3: 0, volumeBoisIndustrieM3: 0, volumeBoisChauffageStere: 0, nombrePerches: 0, nombrePerchettes: 0 });

            const weekLabel = `Semaine N°${week} / ${year} (du ${format(from, "dd/MM/yyyy")} au ${format(to, "dd/MM/yyyy")})`;

            setReportData({
                week: weekLabel,
                fiches: filteredFiches,
                totals,
            });

            setIsLoading(false);
        };
        fetchAndGenerateReport();
    }, [firestore, year, week]);

    if (isLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-background">
                <LoaderCircle className="h-12 w-12 animate-spin text-primary" />
            </div>
        )
    }

    if (!reportData) {
         return <div className="p-10 text-center">Impossible de charger les données du rapport.</div>
    }

     return (
        <div className="bg-gray-100 min-h-screen">
             <header className="p-4 bg-white shadow-md flex justify-between items-center no-print">
                 <h1 className="text-lg font-bold">Aperçu du Bilan Hebdomadaire</h1>
                 <div className="flex gap-2">
                    <Button variant="outline" onClick={() => window.close()}>Fermer</Button>
                    <Button onClick={() => window.print()}>
                        <Printer className="mr-2 h-4 w-4" />
                        Imprimer / Enregistrer en PDF
                    </Button>
                 </div>
            </header>
            <main className="p-4 print-area">
                 <ShuttleSheetDocument {...reportData} />
            </main>
        </div>
    )
}
