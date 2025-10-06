
"use client";

import { StatsCards } from "./components/stats-cards";
import { ExploitationTable } from "./components/exploitation-table";
import { TimberChart } from "./components/timber-chart";
import { ExploitationMap } from "./components/exploitation-map";
import { useFirestore, useMemoFirebase, useUser, useCollection } from "@/firebase";
import { collection, query } from "firebase/firestore";
import type { Convention, Lot, FicheNavette, Permis, Exploitant, Paiement } from "@/lib/types";
import { ConventionSummary } from "./components/convention-summary";
import * as React from "react";
import { FinancialSummary } from "./components/financial-summary";
import { LoaderCircle } from "lucide-react";

export default function DashboardPage() {
    const firestore = useFirestore();
    const { user, profile, isUserLoading } = useUser();
    
    // Use useCollection for real-time data fetching
    const conventionsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'conventions')) : null, [firestore]);
    const { data: allConventions, isLoading: isLoadingConventions } = useCollection<Convention>(conventionsQuery);

    const exploitantsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'exploitants')) : null, [firestore]);
    const { data: exploitantsData, isLoading: isLoadingExploitants } = useCollection<Exploitant>(exploitantsQuery);

    const [allLots, setAllLots] = React.useState<Lot[]>([]);
    const [allFiches, setAllFiches] = React.useState<FicheNavette[]>([]);
    const [allPermis, setAllPermis] = React.useState<Permis[]>([]);
    const [allPaiements, setAllPaiements] = React.useState<Paiement[]>([]);
    const [isSubcollectionsLoading, setIsSubcollectionsLoading] = React.useState(true);

    React.useEffect(() => {
        if (!firestore || !allConventions) {
            setIsSubcollectionsLoading(false);
            return;
        };

        setIsSubcollectionsLoading(true);
        
        const fetchSubcollections = async () => {
            const lotsPromises = allConventions.map(c => query(collection(firestore, 'conventions', c.id, 'lots')));
            const fichesPromises = allConventions.map(c => query(collection(firestore, 'conventions', c.id, 'realisations')));
            const permisPromises = allConventions.map(c => query(collection(firestore, 'conventions', c.id, 'permis')));
            const paiementsPromises = allConventions.map(c => query(collection(firestore, 'conventions', c.id, 'paiements')));

            const [lotsSnaps, fichesSnaps, permisSnaps, paiementsSnaps] = await Promise.all([
                Promise.all(lotsPromises.map(q => getDocs(q))),
                Promise.all(fichesPromises.map(q => getDocs(q))),
                Promise.all(permisPromises.map(q => getDocs(q))),
                Promise.all(paiementsPromises.map(q => getDocs(q))),
            ]);

            const lotsData = lotsSnaps.flatMap((snap, i) => snap.docs.map(doc => ({ id: doc.id, conventionId: allConventions[i].id, ...doc.data() } as Lot)));
            const fichesData = fichesSnaps.flatMap((snap, i) => snap.docs.map(doc => ({ id: doc.id, conventionId: allConventions[i].id, ...doc.data() } as FicheNavette)));
            const permisData = permisSnaps.flatMap((snap, i) => snap.docs.map(doc => ({ id: doc.id, conventionId: allConventions[i].id, ...doc.data() } as Permis)));
            const paiementsData = paiementsSnaps.flatMap((snap, i) => snap.docs.map(doc => ({ id: doc.id, conventionId: allConventions[i].id, ...doc.data() } as Paiement)));

            // Apply filtering based on role
            if (profile?.role === 'chefCirconscription' && profile.communes) {
                const userCommunes = new Set(profile.communes);
                const visibleLots = lotsData.filter(lot => userCommunes.has(lot.commune));
                const visibleLotIds = new Set(visibleLots.map(l => l.id));
                
                setAllLots(visibleLots);
                setAllFiches(fichesData.filter(f => (f.volumes || []).some(v => visibleLotIds.has(v.lotId))));
                setAllPermis(permisData.filter(p => (p.detailsLots || []).some(d => visibleLotIds.has(d.lotId))));
            } else {
                setAllLots(lotsData);
                setAllFiches(fichesData);
                setAllPermis(permisData);
            }
            setAllPaiements(paiementsData);
            setIsSubcollectionsLoading(false);
        };
        
        fetchSubcollections().catch(console.error);

    }, [firestore, allConventions, profile]);
    
  const conventionsData = React.useMemo(() => {
      if (!allConventions) return [];
      if (profile?.role === 'chefCirconscription' && allLots.length > 0) {
        const visibleConventionIds = new Set(allLots.map(l => l.conventionId));
        return allConventions.filter(c => visibleConventionIds.has(c.id));
      }
      return allConventions;
  }, [allConventions, allLots, profile]);


  const isLoading = isUserLoading || isLoadingConventions || isLoadingExploitants || isSubcollectionsLoading;

  if(isLoading) {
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
