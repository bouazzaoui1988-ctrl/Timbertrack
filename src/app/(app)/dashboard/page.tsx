"use client";

import { StatsCards } from "./components/stats-cards";
import { ExploitationTable } from "./components/exploitation-table";
import { TimberChart } from "./components/timber-chart";
import { ExploitationMap } from "./components/exploitation-map";
import { useFirestore, useUser } from "@/firebase";
import { collection, getDocs, query } from "firebase/firestore";
import type { Convention, Lot, FicheNavette, Exploitant, Paiement, Permis } from "@/lib/types";
import * as React from "react";
import { LoaderCircle } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FinancialSummary } from "./components/financial-summary";
import { ConventionSummary } from "./components/convention-summary";

export default function DashboardPage() {
    const firestore = useFirestore();
    const { user, profile } = useUser();
    
    const [isLoading, setIsLoading] = React.useState(true);
    const [allFiches, setAllFiches] = React.useState<FicheNavette[]>([]);
    const [allLots, setAllLots] = React.useState<Lot[]>([]);
    const [conventions, setConventions] = React.useState<Convention[]>([]);
    const [exploitants, setExploitants] = React.useState<Exploitant[]>([]);
    const [allPaiements, setAllPaiements] = React.useState<Paiement[]>([]);
    const [allPermis, setAllPermis] = React.useState<Permis[]>([]);


    React.useEffect(() => {
        const fetchEssentialData = async () => {
            if (!firestore || !user || !profile) return;
            setIsLoading(true);

            try {
                const conventionsQuery = query(collection(firestore, 'conventions'));
                const conventionsSnap = await getDocs(conventionsQuery);
                const conventionsData = conventionsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Convention));
                setConventions(conventionsData);

                const exploitantsQuery = query(collection(firestore, 'exploitants'));
                const exploitantsSnap = await getDocs(exploitantsQuery);
                const exploitantsData = exploitantsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Exploitant));
                setExploitants(exploitantsData);

                if (conventionsData.length > 0) {
                    const fichesPromises = conventionsData.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'realisations'))));
                    const lotsPromises = conventionsData.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'lots'))));
                    const paiementsPromises = conventionsData.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'paiements'))));
                    const permisPromises = conventionsData.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'permis'))));

                    const [fichesSnapshots, lotsSnapshots, paiementsSnapshots, permisSnapshots] = await Promise.all([
                        Promise.all(fichesPromises),
                        Promise.all(lotsPromises),
                        Promise.all(paiementsPromises),
                        Promise.all(permisPromises),
                    ]);

                    const lotsData = lotsSnapshots.flatMap((snap, index) => snap.docs.map(doc => ({ id: doc.id, conventionId: conventionsData[index].id, ...doc.data() } as Lot)));
                    const fichesData = fichesSnapshots.flatMap((snap, index) => snap.docs.map(doc => ({ id: doc.id, conventionId: conventionsData[index].id, ...doc.data() } as FicheNavette)));
                    const paiementsData = paiementsSnapshots.flatMap((snap, index) => snap.docs.map(doc => ({ id: doc.id, conventionId: conventionsData[index].id, ...doc.data() } as Paiement)));
                    const permisData = permisSnapshots.flatMap((snap, index) => snap.docs.map(doc => ({ id: doc.id, conventionId: conventionsData[index].id, ...doc.data() } as Permis)));

                    setAllPaiements(paiementsData);
                    setAllPermis(permisData);

                    if (profile.role === 'chefCirconscription' && profile.communes) {
                        const userCommunes = new Set(profile.communes);
                        const visibleLots = lotsData.filter(lot => userCommunes.has(lot.commune));
                        const visibleLotIds = new Set(visibleLots.map(l => l.id));
                        
                        setAllLots(visibleLots);
                        setAllFiches(fichesData.filter(f => (f.volumes || []).some(v => visibleLotIds.has(v.lotId))));
                    } else {
                        setAllLots(lotsData);
                        setAllFiches(fichesData);
                    }
                } else {
                    setAllLots([]);
                    setAllFiches([]);
                    setAllPaiements([]);
                    setAllPermis([]);
                }
            } catch (error) {
                console.error("Error fetching dashboard data:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchEssentialData();
    }, [firestore, user, profile]);


  if(isLoading) {
    return (
        <div className="flex h-full w-full items-center justify-center p-8">
            <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
        </div>
    );
  }
  
  const WelcomeMessage = () => {
    if (!profile) return null;
  
    if (profile.role === 'chefCirconscription' && profile.circonscriptionName) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>Tableau de bord de la Circonscription : {profile.circonscriptionName}</CardTitle>
            <CardDescription>
              Voici un aperçu des activités de votre circonscription.
            </CardDescription>
          </CardHeader>
        </Card>
      );
    }
  
    if (profile.role === 'admin' || profile.role === 'chefService') {
      return (
        <Card>
          <CardHeader>
            <CardTitle>Tableau de Bord Global</CardTitle>
            <CardDescription>
              Bienvenue ! Voici un aperçu de toutes les activités d'exploitation.
            </CardDescription>
          </CardHeader>
        </Card>
      );
    }
  
    return null;
  };


  return (
    <div className="flex flex-col gap-8">
      <WelcomeMessage />
      <StatsCards fiches={allFiches} />
      <FinancialSummary conventions={conventions} allPaiements={allPaiements} />
      <ConventionSummary 
          conventions={conventions} 
          allLots={allLots} 
          allPermis={allPermis} 
          allFiches={allFiches} 
      />
      <div className="grid gap-8 md:grid-cols-1">
        <ExploitationTable 
            fiches={allFiches} 
            lots={allLots} 
            conventions={conventions}
            exploitants={exploitants}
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
