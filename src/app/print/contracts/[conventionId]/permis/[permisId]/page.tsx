"use client"

import * as React from "react"
import { useCollection, useDoc, useFirestore, useMemoFirebase, useUser } from "@/firebase"
import { doc, collection } from "firebase/firestore"
import type { Convention, Exploitant, Lot, Paiement, Permis } from "@/lib/types"
import { LoaderCircle, Printer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PermisDocument } from "@/components/permis-document"
import { useRouter } from "next/navigation"

export default function PermisPrintPage({ params }: { params: { conventionId: string; permisId: string } }) {
    const firestore = useFirestore();
    const router = useRouter();
    const { user, isUserLoading: isAuthLoading } = useUser();
    
    // This hook is essential for Next.js 15 to correctly handle params in client components.
    const resolvedParams = React.use(params);
    const { conventionId, permisId } = resolvedParams;

    const conventionRef = useMemoFirebase(() => 
        firestore && conventionId ? doc(firestore, 'conventions', conventionId) : null,
    [firestore, conventionId])
    const { data: convention, isLoading: isLoadingConvention } = useDoc<Convention>(conventionRef)
    
    const permisRef = useMemoFirebase(() =>
        firestore && conventionId && permisId ? doc(firestore, 'conventions', conventionId, 'permis', permisId) : null,
    [firestore, conventionId, permisId])
    const { data: permis, isLoading: isLoadingPermis } = useDoc<Permis>(permisRef)

    const exploitantRef = useMemoFirebase(() =>
        (firestore && convention) ? doc(firestore, 'exploitants', convention.exploitantId) : null,
    [firestore, convention])
    const { data: exploitant, isLoading: isLoadingExploitant } = useDoc<Exploitant>(exploitantRef)

    const lotsRef = useMemoFirebase(() =>
        firestore && conventionId ? collection(firestore, 'conventions', conventionId, 'lots') : null,
    [firestore, conventionId])
    const { data: lots, isLoading: isLoadingLots } = useCollection<Lot>(lotsRef)

    const paiementRef = useMemoFirebase(() =>
        (firestore && permis) ? doc(firestore, 'conventions', conventionId, 'paiements', permis.paiementId) : null,
    [firestore, conventionId, permis])
    const { data: paiement, isLoading: isLoadingPaiement } = useDoc<Paiement>(paiementRef)
    
    // Redirect if not authenticated
    React.useEffect(() => {
        if (!isAuthLoading && !user) {
            router.push('/login');
        }
    }, [isAuthLoading, user, router]);

    const isLoading = isAuthLoading || isLoadingConvention || isLoadingPermis || isLoadingExploitant || isLoadingLots || isLoadingPaiement;

    React.useEffect(() => {
        const handleBeforePrint = () => {
            document.body.classList.add('is-printing');
        };
        const handleAfterPrint = () => {
            document.body.classList.remove('is-printing');
        };

        window.addEventListener('beforeprint', handleBeforePrint);
        window.addEventListener('afterprint', handleAfterPrint);

        return () => {
            window.removeEventListener('beforeprint', handleBeforePrint);
            window.removeEventListener('afterprint', handleAfterPrint);
        };
    }, []);


    if (isLoading || !user) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-background">
                <LoaderCircle className="h-12 w-12 animate-spin text-primary" />
            </div>
        )
    }
    
    if (!permis || !convention) {
        return <div className="p-10 text-center">Impossible de charger les données du permis.</div>
    }

    return (
        <div className="bg-gray-100 min-h-screen">
             <header className="p-4 bg-white shadow-md flex justify-between items-center no-print">
                 <h1 className="text-lg font-bold">Aperçu du Permis N°{permis.numero}</h1>
                 <div className="flex gap-2">
                    <Button variant="outline" onClick={() => router.back()}>Retour</Button>
                    <Button onClick={() => window.print()}>
                        <Printer className="mr-2 h-4 w-4" />
                        Imprimer / Enregistrer en PDF
                    </Button>
                 </div>
            </header>
            <main className="p-8 print-area">
                <PermisDocument 
                    permis={permis}
                    convention={convention}
                    exploitant={exploitant}
                    lots={lots || []}
                    paiement={paiement}
                />
            </main>
        </div>
    )
}

    