
"use client";
import * as React from "react";
import { useFirestore, useUser } from "@/firebase";
import { collection, getDocs, query } from "firebase/firestore";
import type { Convention, Exploitant, FicheNavette, Lot, Paiement } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExploitationReport } from "./components/exploitation-report";
import { LoaderCircle } from "lucide-react";
import { ShuttleSheetReport } from "./components/shuttle-sheet-report";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";


export default function AnalysesPage() {
    const firestore = useFirestore();
    const { user, profile } = useUser();

    const [isLoading, setIsLoading] = React.useState(true);
    const [conventions, setConventions] = React.useState<Convention[]>([]);
    const [exploitants, setExploitants] = React.useState<Exploitant[]>([]);
    const [allFiches, setAllFiches] = React.useState<FicheNavette[]>([]);
    const [allLots, setAllLots] = React.useState<Lot[]>([]);
    const [allPaiements, setAllPaiements] = React.useState<Paiement[]>([]);

    React.useEffect(() => {
        const fetchAllData = async () => {
            if (!firestore || !user || !profile) return;
            // No need to fetch data for chefService for now
            if (profile.role === 'chefService') {
                setIsLoading(false);
                return;
            }
            setIsLoading(true);

            const conventionsQuery = query(collection(firestore, 'conventions'));
            const exploitantsQuery = query(collection(firestore, 'exploitants'));

            try {
                const [conventionsSnap, exploitantsSnap] = await Promise.all([
                    getDocs(conventionsQuery),
                    getDocs(exploitantsQuery)
                ]);

                const conventionsData = conventionsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Convention));
                const exploitantsData = exploitantsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Exploitant));
                
                setConventions(conventionsData);
                setExploitants(exploitantsData);
                
                if (conventionsData.length > 0) {
                     const fichesPromises = conventionsData.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'realisations'))));
                     const lotsPromises = conventionsData.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'lots'))));
                     const paiementsPromises = conventionsData.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'paiements'))));
                    
                     const [fichesSnapshots, lotsSnapshots, paiementsSnapshots] = await Promise.all([
                        Promise.all(fichesPromises),
                        Promise.all(lotsPromises),
                        Promise.all(paiementsPromises),
                     ]);

                    let lots = lotsSnapshots.flatMap((snap, index) => snap.docs.map(doc => ({ id: doc.id, conventionId: conventionsData[index].id, ...doc.data() } as Lot)));
                    if (profile?.role === 'chefCirconscription' && profile.communes) {
                        const userCommunes = new Set(profile.communes);
                        lots = lots.filter(lot => userCommunes.has(lot.commune));
                    }
                    setAllLots(lots);
                    const visibleLotIds = new Set(lots.map(l => l.id));

                    const fiches = fichesSnapshots.flatMap((snap, index) => {
                        const convention = conventionsData[index];
                        const exploitant = exploitantsData.find(e => e.id === convention.exploitantId);
                        
                        return snap.docs.map(doc => {
                            const ficheData = doc.data() as Omit<FicheNavette, 'id' | 'conventionId'>;
                            const ficheLots = (ficheData.volumes || []).map(v => lots.find(l => l.id === v.lotId)).filter(Boolean) as Lot[];
                            
                            return { 
                                id: doc.id, 
                                conventionId: convention.id, 
                                ...ficheData,
                                exploitantName: exploitant?.name || 'Inconnu',
                                lotDetails: ficheLots,
                                conventionName: convention.name,
                                dateConvention: convention.dateConvention
                            } as FicheNavette;
                        });
                    }).filter(f => f.volumes.some(v => visibleLotIds.has(v.lotId)));
                    setAllFiches(fiches);
                    
                    const paiements = paiementsSnapshots.flatMap((snap, index) => snap.docs.map(doc => ({ id: doc.id, conventionId: conventionsData[index].id, ...doc.data() } as Paiement)));
                    setAllPaiements(paiements);
                }
            } catch (error) {
                console.error("Failed to fetch analyses data:", error);
            } finally {
                setIsLoading(false);
            }
        }
        fetchAllData();
    }, [firestore, user, profile]);


    if (isLoading) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
            </div>
        );
    }
    
    if (profile?.role === 'chefService') {
        return (
            <Tabs defaultValue="chefService">
                <TabsList>
                    <TabsTrigger value="chefService">Rapports Chef de Service</TabsTrigger>
                </TabsList>
                <TabsContent value="chefService">
                     <Card>
                        <CardHeader>
                            <CardTitle>Rapports Spécifiques</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">Le contenu pour les rapports du Chef de Service sera bientôt disponible.</p>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        )
    }
    
    return (
        <Tabs defaultValue="exploitation">
            <TabsList>
                <TabsTrigger value="exploitation">Bilan d'Exploitation</TabsTrigger>
                <TabsTrigger value="navette">Bilan Fiches Navettes</TabsTrigger>
                <TabsTrigger value="financier">Bilan Financier</TabsTrigger>
            </TabsList>
            <TabsContent value="exploitation">
                <ExploitationReport 
                    allLots={allLots}
                    allFiches={allFiches}
                    conventions={conventions}
                />
            </TabsContent>
             <TabsContent value="navette">
                 <ShuttleSheetReport
                    conventions={conventions}
                    exploitants={exploitants}
                    allLots={allLots}
                    allFiches={allFiches}
                />
            </TabsContent>
            <TabsContent value="financier">
                 <div className="p-4 text-center text-muted-foreground">Le bilan financier sera bientôt disponible.</div>
            </TabsContent>
        </Tabs>
    );
}
