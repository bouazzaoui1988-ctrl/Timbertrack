"use client";

import type { ShuttleSheetReportData } from "@/lib/types";

export function ShuttleSheetDocument({ week, fiches, lots, conventions, totals }: ShuttleSheetReportData) {

    const formatDate = (dateString?: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const userTimezoneOffset = date.getTimezoneOffset() * 60000;
        const adjustedDate = new Date(date.getTime() + userTimezoneOffset);
        return adjustedDate.toLocaleDateString('fr-FR', {day: '2-digit', month: '2-digit', year: 'numeric'});
    }

    const getLotNumero = (lotId: string) => lots.find(l => l.id === lotId)?.numero || 'Inconnu';
    const getConventionName = (conventionId?: string) => conventions?.find(c => c.id === conventionId)?.name || 'Inconnue';


    return (
        <div className="bg-white text-black p-8 font-serif text-sm">
            <header className="text-center mb-8">
                <h1 className="text-xl font-bold">BILAN HEBDOMADAIRE DES FICHES NAVETTES</h1>
                <h2 className="text-lg">{week}</h2>
            </header>

            <section>
                <table className="w-full border-collapse border border-gray-400">
                    <thead className="bg-gray-100">
                        <tr className="text-center font-bold">
                            <th className="border border-gray-400 p-1">Date</th>
                            <th className="border border-gray-400 p-1">N° Fiche</th>
                            <th className="border border-gray-400 p-1">Convention</th>
                            <th className="border border-gray-400 p-1">Lot(s)</th>
                            <th className="border border-gray-400 p-1">Destination</th>
                            <th className="border border-gray-400 p-1">Matricule</th>
                            <th className="border border-gray-400 p-1">Vol. BO (m³)</th>
                            <th className="border border-gray-400 p-1">Vol. BI (m³)</th>
                            <th className="border border-gray-400 p-1">Vol. BC (st)</th>
                            <th className="border border-gray-400 p-1">Perches</th>
                            <th className="border border-gray-400 p-1">Perchettes</th>
                        </tr>
                    </thead>
                    <tbody>
                        {fiches.map(fiche => {
                            const ficheTotals = fiche.volumes.reduce((acc, v) => {
                                acc.bo += v.volumeBoisOeuvreM3 || 0;
                                acc.bi += v.volumeBoisIndustrieM3 || 0;
                                acc.bc += v.volumeBoisChauffageStere || 0;
                                acc.perches += v.nombrePerches || 0;
                                acc.perchettes += v.nombrePerchettes || 0;
                                return acc;
                            }, { bo: 0, bi: 0, bc: 0, perches: 0, perchettes: 0 });
                             const uniqueLotIds = [...new Set(fiche.volumes.map(v => v.lotId))];

                            return(
                            <tr key={fiche.id}>
                                <td className="border border-gray-400 p-1 text-center">{formatDate(fiche.date)}</td>
                                <td className="border border-gray-400 p-1 text-center">{fiche.numeroFicheNavette}</td>
                                <td className="border border-gray-400 p-1">{getConventionName(fiche.conventionId)}</td>
                                <td className="border border-gray-400 p-1 text-center">{uniqueLotIds.map(getLotNumero).join(', ')}</td>
                                <td className="border border-gray-400 p-1">{fiche.destinationCamion}</td>
                                <td className="border border-gray-400 p-1 text-center">{fiche.matriculeCamion}</td>
                                <td className="border border-gray-400 p-1 text-right">{ficheTotals.bo.toFixed(2)}</td>
                                <td className="border border-gray-400 p-1 text-right">{ficheTotals.bi.toFixed(2)}</td>
                                <td className="border border-gray-400 p-1 text-right">{ficheTotals.bc.toFixed(1)}</td>
                                <td className="border border-gray-400 p-1 text-right">{ficheTotals.perches}</td>
                                <td className="border border-gray-400 p-1 text-right">{ficheTotals.perchettes}</td>
                            </tr>
                        )})}
                    </tbody>
                    <tfoot className="bg-gray-100 font-bold">
                        <tr>
                            <td colSpan={6} className="border border-gray-400 p-1 text-right">TOTAL</td>
                            <td className="border border-gray-400 p-1 text-right">{(totals.volumeBoisOeuvreM3 || 0).toFixed(2)}</td>
                            <td className="border border-gray-400 p-1 text-right">{(totals.volumeBoisIndustrieM3 || 0).toFixed(2)}</td>
                            <td className="border border-gray-400 p-1 text-right">{(totals.volumeBoisChauffageStere || 0).toFixed(1)}</td>
                            <td className="border border-gray-400 p-1 text-right">{totals.nombrePerches || 0}</td>
                            <td className="border border-gray-400 p-1 text-right">{totals.nombrePerchettes || 0}</td>
                        </tr>
                    </tfoot>
                </table>
                 {fiches.length === 0 && <p className="text-center mt-4 text-gray-500">Aucune fiche navette pour la semaine sélectionnée.</p>}
            </section>
            
            <footer className="mt-16 text-right">
                <div className="inline-block text-center">
                    <p>Fait à Sidi Bel Abbès, le {new Date().toLocaleDateString('fr-FR')}</p>
                    <p className="mt-8 font-bold">Le Chef de Circonscription</p>
                </div>
            </footer>
        </div>
    );
}
