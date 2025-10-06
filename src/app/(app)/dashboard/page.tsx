
"use client";

import { StatsCards } from "./components/stats-cards";
import { ExploitationTable } from "./components/exploitation-table";
import { TimberChart } from "./components/timber-chart";
import { ExploitationMap } from "./components/exploitation-map";
import { useFirestore, useMemoFirebase, useUser } from "@/firebase";
import { collection, query, getDocs } from "firebase/firestore";
import type { Convention, Lot, FicheNavette, Permis, Exploitant, Paiement } from "@/lib/types";
import { ConventionSummary } from "./components/convention-summary";
import * as React from "react";
import { FinancialSummary } from "./components/financial-summary";
import { LoaderCircle } from "lucide-react";

export default function DashboardPage() {
    const firestore = useFirestore();
    const { user, profile, isUserLoading } = useUser();
    
    const [isLoading, setIsLoading] = React.useState(true);
    const [conventionsData, setConventionsData] = React.useState<Convention[]>([]);
    const [exploitantsData, setExploitantsData] = React.useState<Exploitant[]>([]);
    const [allFiches, setAllFiches] = React.useState<FicheNavette[]>([]);
    const [allLots, setAllLots] = React.useState<Lot[]>([]);
    const [allPermis, setAllPermis] = React.useState<Permis[]>([]);
    const [allPaiements, setAllPaiements] = React.useState<Paiement[]>([]);

    React.useEffect(() => {
      const fetchAllData = async () => {
        if (!firestore || !user) return;
        setIsLoading(true);

        const conventionsQuery = query(collection(firestore, 'conventions'));
        const exploitantsQuery = query(collection(firestore, 'exploitants'));

        try {
            const [conventionsSnap, exploitantsSnap] = await Promise.all([
                getDocs(conventionsQuery),
                getDocs(exploitantsQuery)
            ]);

            const conventions = conventionsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Convention));
            const exploitants = exploitantsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Exploitant));
            
            setConventionsData(conventions);
            setExploitantsData(exploitants);
            
            if (conventions.length > 0) {
                 const fichesPromises = conventions.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'realisations'))));
                 const lotsPromises = conventions.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'lots'))));
                 const permisPromises = conventions.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'permis'))));
                 const paiementsPromises = conventions.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'paiements'))));

                 const [fichesSnapshots, lotsSnapshots, permisSnapshots, paiementsSnapshots] = await Promise.all([
                    Promise.all(fichesPromises),
                    Promise.all(lotsPromises),
                    Promise.all(permisPromises),
                    Promise.all(paiementsPromises),
                 ]);
                 
                 let lots = lotsSnapshots.flatMap((snap, index) => snap.docs.map(doc => ({ id: doc.id, conventionId: conventions[index].id, ...doc.data() } as Lot)));
                 
                 // Filter by circonscription if user is chefCirconscription
                 if (profile?.role === 'chefCirconscription' && profile.communes) {
                    const userCommunes = new Set(profile.communes);
                    lots = lots.filter(lot => userCommunes.has(lot.commune));
                 }
                 setAllLots(lots);
                 const visibleLotIds = new Set(lots.map(l => l.id));


                 const fiches = fichesSnapshots.flatMap((snap, index) => snap.docs.map(doc => ({ id: doc.id, conventionId: conventions[index].id, ...doc.data() } as FicheNavette)));
                 const filteredFiches = fiches.filter(f => f.volumes.some(v => visibleLotIds.has(v.lotId)));
                 setAllFiches(filteredFiches);
                 
                 const permis = permisSnapshots.flatMap((snap, index) => snap.docs.map(doc => ({ id: doc.id, conventionId: conventions[index].id, ...doc.data() } as Permis)));
                 const filteredPermis = permis.filter(p => (p.detailsLots || []).some(d => visibleLotIds.has(d.lotId)));
                 setAllPermis(filteredPermis);

                 const paiements = paiementsSnapshots.flatMap((snap, index) => snap.docs.map(doc => ({ id: doc.id, conventionId: conventions[index].id, ...doc.data() } as Paiement)));
                 setAllPaiements(paiements);
            }
        } catch (error) {
            console.error("Failed to fetch dashboard data:", error);
        } finally {
            setIsLoading(false);
        }
      }
      
      fetchAllData();
    }, [firestore, user, profile]);

  if(isUserLoading || isLoading) {
    return (
        <div className="flex h-full w-full items-center justify-center p-8">
            <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <StatsCards fiches={allFiches} />
      <FinancialSummary conventions={conventionsData || []} allPaiements={allPaiements} />
      <ConventionSummary 
        conventions={conventionsData || []} 
        allLots={allLots}
        allPermis={allPermis}
        allFiches={allFiches}
      />
      <div className="grid gap-8 md:grid-cols-1">
        <ExploitationTable 
            fiches={allFiches} 
            lots={allLots} 
            conventions={conventionsData || []}
            exploitants={exploitantsData || []}
        />
      </div>
       <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-3">
            <ExploitationMap />
        </div>
        <div className="lg:col-span-2">
            <TimberChart fiches={allFiches} lots={allLots}/>
        </div>
      </div>
    </div>
  );
}
