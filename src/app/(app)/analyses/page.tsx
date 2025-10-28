
"use client";
import * as React from "react";
import { useFirestore, useUser } from "@/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import type { Convention, Exploitant, FicheNavette, Lot, Paiement, FicheNettoyage, Permis } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExploitationReport } from "./components/exploitation-report";
import { LoaderCircle } from "lucide-react";
import { ShuttleSheetReport } from "./components/shuttle-sheet-report";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CleaningReport } from "./components/cleaning-report";
import { ConventionStatusReport } from "./components/convention-status-report";


export default function AnalysesPage() {
    const firestore = useFirestore();
    const { user, profile } = useUser();

    const [isLoading, setIsLoading] = React.useState(true);
    const [conventions, setConventions] = React.useState<Convention[]>([]);
    const [exploitants, setExploitants] = React.useState<Exploitant[]>([]);
    const [allFiches, setAllFiches] = React.useState<FicheNavette[]>([]);
    const [allLots, setAllLots] = React.useState<Lot[]>([]);
    const [allPaiements, setAllPaiements] = React.useState<Paiement[]>([]);
    const [allFichesNettoyage, setAllFichesNettoyage] = React.useState<FicheNettoyage[]>([]);
    const [allPermis, setAllPermis] = React.useState<Permis[]>([]);


    React.useEffect(() => {
        const fetchAllData = async () => {
            if (!firestore || !user || !profile) return;
            // No need to fetch data for chefService for now
            if (profile.role === 'chefService') {
                setIsLoading(false);
                return;
            }
            setIsLoading(true);

            try {
                let conventionsQuery = query(collection(firestore, 'conventions'));
                if (profile.role === 'chefCirconscription' && profile.circonscriptionId) {
                    conventionsQuery = query(conventionsQuery, where('circonscriptionId', '==', profile.circonscriptionId));
                }

                const [conventionsSnap, exploitantsSnap] = await Promise.all([
                    getDocs(conventionsQuery),
                    getDocs(collection(firestore, 'exploitants')),
                ]);

                const conventionsData = conventionsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Convention));
                const exploitantsData = exploitantsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Exploitant));
                
                setConventions(conventionsData);
                setExploitants(exploitantsData);
                
                if (conventionsData.length > 0) {
                     const fichesPromises = conventionsData.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'realisations'))));
                     const lotsPromises = conventionsData.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'lots'))));
                     const paiementsPromises = conventionsData.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'paiements'))));
                     const nettoyagePromises = conventionsData.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'nettoyage'))));
                     const permisPromises = conventionsData.map(c => getDocs(query(collection(firestore, 'conventions', c.id, 'permis'))));
                    
                     const [fichesSnapshots, lotsSnapshots, paiementsSnapshots, nettoyageSnapshots, permisSnapshots] = await Promise.all([
                        Promise.all(fichesPromises),
                        Promise.all(lotsPromises),
                        Promise.all(paiementsPromises),
                        Promise.all(nettoyagePromises),
                        Promise.all(permisPromises),
                     ]);

                    let lotsData = lotsSnapshots.flatMap((snap, index) => snap.docs.map(doc => ({ id: doc.id, conventionId: conventionsData[index].id, ...doc.data() } as Lot)));
                    // Further filter lots for chefCirconscription based on their communes
                    if (profile.role === 'chefCirconscription' && profile.communes) {
                        const userCommunes = new Set(profile.communes);
                        lotsData = lotsData.filter(lot => userCommunes.has(lot.commune));
                    }
                    setAllLots(lotsData);
                    
                    const visibleLotIds = new Set(lotsData.map(l => l.id));

                    const fiches = fichesSnapshots.flatMap((snap, index) => 
                        snap.docs.map(doc => ({ 
                            id: doc.id, 
                            conventionId: conventionsData[index].id, 
                            ...doc.data() 
                        } as FicheNavette))
                    ).filter(f => f.volumes.some(v => visibleLotIds.has(v.lotId)));
                    setAllFiches(fiches);
                    
                    const paiements = paiementsSnapshots.flatMap((snap, index) => snap.docs.map(doc => ({ id: doc.id, conventionId: conventionsData[index].id, ...doc.data() } as Paiement)));
                    setAllPaiements(paiements);
                    
                    const permis = permisSnapshots.flatMap((snap, index) => snap.docs.map(doc => ({ id: doc.id, conventionId: conventionsData[index].id, ...doc.data() } as Permis)));
                    setAllPermis(permis);

                    const fichesNettoyage = nettoyageSnapshots.flatMap((snap, index) => snap.docs.map(doc => ({ id: doc.id, conventionId: conventionsData[index].id, ...doc.data() } as FicheNettoyage))).filter(f => visibleLotIds.has(f.lotId));
                    setAllFichesNettoyage(fichesNettoyage);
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
                <TabsTrigger value="suivi">Suivi par Convention</TabsTrigger>
                <TabsTrigger value="exploitation">Bilan d'Exploitation</TabsTrigger>
                <TabsTrigger value="navette">Bilan Fiches Navettes</TabsTrigger>
                <TabsTrigger value="nettoyage">Bilan Nettoyage</TabsTrigger>
            </TabsList>
             <TabsContent value="suivi">
                <ConventionStatusReport
                    conventions={conventions}
                    exploitants={exploitants}
                    allLots={allLots}
                    allPermis={allPermis}
                    allFiches={allFiches}
                    allPaiements={allPaiements}
                    circonscriptionName={profile?.circonscriptionName}
                />
            </TabsContent>
            <TabsContent value="exploitation">
                <ExploitationReport 
                    allLots={allLots}
                    allFiches={allFiches}
                    conventions={conventions}
                    exploitants={exploitants}
                    allPaiements={allPaiements}
                    circonscriptionName={profile?.circonscriptionName}
                />
            </TabsContent>
             <TabsContent value="navette">
                 <ShuttleSheetReport
                    conventions={conventions}
                    exploitants={exploitants}
                    allLots={allLots}
                    allFiches={allFiches}
                    circonscriptionName={profile?.circonscriptionName}
                />
            </TabsContent>
            <TabsContent value="nettoyage">
                 <CleaningReport
                    conventions={conventions}
                    exploitants={exploitants}
                    allLots={allLots}
                    allFichesNettoyage={allFichesNettoyage}
                    circonscriptionName={profile?.circonscriptionName}
                />
            </TabsContent>
        </Tabs>
    );
}
