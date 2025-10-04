
"use client";

import { StatsCards } from "./components/stats-cards";
import { ExploitationTable } from "./components/exploitation-table";
import { TimberChart } from "./components/timber-chart";
import { ExploitationMap } from "./components/exploitation-map";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, getDocs } from "firebase/firestore";
import type { Convention, Lot, FicheNavette, Permis, Exploitant, Paiement } from "@/lib/types";
import { ConventionSummary } from "./components/convention-summary";
import * as React from "react";
import { FinancialSummary } from "./components/financial-summary";

export default function DashboardPage() {
    const firestore = useFirestore();

    const conventionsQuery = useMemoFirebase(() => 
      firestore ? query(collection(firestore, 'conventions')) : null
    , [firestore]);
    const { data: conventionsData } = useCollection<Convention>(conventionsQuery);
    
    const exploitantsQuery = useMemoFirebase(() =>
        firestore ? query(collection(firestore, 'exploitants')) : null,
        [firestore]
    )
    const { data: exploitantsData } = useCollection<Exploitant>(exploitantsQuery);

    const [allFiches, setAllFiches] = React.useState<FicheNavette[]>([]);
    const [allLots, setAllLots] = React.useState<Lot[]>([]);
    const [allPermis, setAllPermis] = React.useState<Permis[]>([]);
    const [allPaiements, setAllPaiements] = React.useState<Paiement[]>([]);

    React.useEffect(() => {
      const fetchAllData = async () => {
        if (firestore && conventionsData) {
          const fichesPromises = conventionsData.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'realisations'))));
          const lotsPromises = conventionsData.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'lots'))));
          const permisPromises = conventionsData.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'permis'))));
          const paiementsPromises = conventionsData.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'paiements'))));


          const [fichesSnapshots, lotsSnapshots, permisSnapshots, paiementsSnapshots] = await Promise.all([
            Promise.all(fichesPromises),
            Promise.all(lotsPromises),
            Promise.all(permisPromises),
            Promise.all(paiementsPromises),
          ]);
          
          const fiches = fichesSnapshots.flatMap((snap, index) => snap.docs.map(doc => ({ id: doc.id, conventionId: conventionsData[index].id, ...doc.data() } as FicheNavette)));
          setAllFiches(fiches);

          const lots = lotsSnapshots.flatMap((snap, index) => snap.docs.map(doc => ({ id: doc.id, conventionId: conventionsData[index].id, ...doc.data() } as Lot)));
          setAllLots(lots);
          
          const permis = permisSnapshots.flatMap((snap, index) => snap.docs.map(doc => ({ id: doc.id, conventionId: conventionsData[index].id, ...doc.data() } as Permis)));
          setAllPermis(permis);

          const paiements = paiementsSnapshots.flatMap((snap, index) => snap.docs.map(doc => ({ id: doc.id, conventionId: conventionsData[index].id, ...doc.data() } as Paiement)));
          setAllPaiements(paiements);
        }
      }
      fetchAllData();
    }, [firestore, conventionsData]);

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
