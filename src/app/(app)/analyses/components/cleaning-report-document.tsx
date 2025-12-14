
"use client";

import type { CleaningFiche, CleaningReportData } from "@/lib/types";

const circonscriptionArabicNames: { [key: string]: string } = {
    "Sidi Ali Benyoub": "سيدي علي بن يوب",
    "Ras El Ma": "رأس الماء",
    "Sidi Bel Abbes": "سيدي بلعباس",
};

export function CleaningReportDocument({ period, reportDate, fiches, totals, circonscriptionName }: CleaningReportData) {

    const formatDate = (dateString?: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const userTimezoneOffset = date.getTimezoneOffset() * 60000;
        const adjustedDate = new Date(date.getTime() + userTimezoneOffset);
        return adjustedDate.toLocaleDateString('fr-FR', {day: '2-digit', month: '2-digit', year: 'numeric'});
    }
    
    const lieu = circonscriptionName || 'Sidi Bel Abbès';
    const circonscriptionArabe = circonscriptionArabicNames[lieu] || "سيدي بلعباس";

    const groupedByConvention = fiches.reduce((acc, fiche) => {
        const conventionKey = fiche.conventionName || 'Inconnue';
        if (!acc[conventionKey]) {
            acc[conventionKey] = {
                exploitantName: fiche.exploitantName,
                lots: {}
            };
        }
        
        const lotKey = fiche.lotNumero || 'Inconnu';
        if (!acc[conventionKey].lots[lotKey]) {
            acc[conventionKey].lots[lotKey] = {
                surface: 0,
                volumeDebritM3: 0,
                nombreOuvriers: 0,
                nombreBucherons: 0,
            };
        }
        
        acc[conventionKey].lots[lotKey].surface += fiche.surface || 0;
        acc[conventionKey].lots[lotKey].volumeDebritM3 += fiche.volumeDebritM3 || 0;
        acc[conventionKey].lots[lotKey].nombreOuvriers += fiche.nombreOuvriers || 0;
        acc[conventionKey].lots[lotKey].nombreBucherons += fiche.nombreBucherons || 0;

        return acc;
    }, {} as Record<string, { exploitantName: string; lots: Record<string, { surface: number; volumeDebritM3: number; nombreOuvriers: number; nombreBucherons: number; }> }>);


    return (
        <div className="bg-white text-black p-4 font-['Century_Gothic']" dir="rtl">
            <div className="text-center font-bold text-sm">
                <p>الجمهـــوريـة الجـزائـريــة الديمقـراطيـة الشعبيــة</p>
                <p>وزارة الفلاحــة و التنمية الريفيـة</p>
                <p>المديرية العامــــة للغـــــابــــات</p>
            </div>
            
            <div className="flex justify-between items-start mt-4 text-xs">
                <div className="text-left font-bold text-gray-700" dir="ltr">
                    <p>Fait à {lieu}, le: {formatDate(reportDate)}</p>
                </div>
                <div className="text-right font-bold">
                    <p>محافظــــة الغابات سيدي بلعباس</p>
                    <p>مقاطعة الغابات {circonscriptionArabe}</p>
                </div>
            </div>

            <div className="text-center my-8">
                 <h1 className="text-2xl font-bold underline">BILAN DES TRAVAUX DE NETTOYAGE</h1>
                 <h2 className="text-xl mt-2">{period}</h2>
            </div>

            <table className="w-full border-collapse mt-4 text-[9pt]">
                <thead className="font-bold text-center align-middle bg-gray-100">
                    <tr className="border-b-2 border-gray-400">
                        <td className="p-2">الصفقة / المستغل<br/>Convention / Exploitant</td>
                        <td className="p-2">القطعة<br/>Lot</td>
                        <td className="p-2">المساحة (هكتار)<br/>Surface (ha)</td>
                        <td className="p-2">حجم المخلفات (م³)<br/>Vol. Débris (m³)</td>
                        <td className="p-2">عدد العمال<br/>Ouvriers</td>
                        <td className="p-2">عدد الحطابين<br/>Bûcherons</td>
                    </tr>
                </thead>
                <tbody>
                     {Object.entries(groupedByConvention).map(([conventionName, conventionData]) => {
                        const conventionTotal = Object.values(conventionData.lots).reduce((acc, lot) => {
                            acc.surface += lot.surface;
                            acc.volumeDebritM3 += lot.volumeDebritM3;
                            acc.nombreOuvriers += lot.nombreOuvriers;
                            acc.nombreBucherons += lot.nombreBucherons;
                            return acc;
                        }, { surface: 0, volumeDebritM3: 0, nombreOuvriers: 0, nombreBucherons: 0 });

                        return (
                            <>
                                <tr className="font-bold bg-gray-200 text-center">
                                    <td className="p-2 text-left">
                                        <div>{conventionName}</div>
                                        <div className="text-xs font-normal">{conventionData.exploitantName}</div>
                                    </td>
                                    <td className="p-2">المجموع</td>
                                    <td className="p-2">{conventionTotal.surface.toFixed(2)}</td>
                                    <td className="p-2">{conventionTotal.volumeDebritM3.toFixed(2)}</td>
                                    <td className="p-2">{conventionTotal.nombreOuvriers}</td>
                                    <td className="p-2">{conventionTotal.nombreBucherons}</td>
                                </tr>
                                {Object.entries(conventionData.lots).map(([lotNumero, lotData]) => (
                                    <tr className="text-center text-[10pt] align-top border-b border-gray-300">
                                        <td></td>
                                        <td className="p-2">{lotNumero}</td>
                                        <td className="p-2">{lotData.surface.toFixed(2)}</td>
                                        <td className="p-2">{lotData.volumeDebritM3.toFixed(2)}</td>
                                        <td className="p-2">{lotData.nombreOuvriers}</td>
                                        <td className="p-2">{lotData.nombreBucherons}</td>
                                    </tr>
                                ))}
                            </>
                        )
                    })}
                </tbody>
                <tfoot className="font-bold text-center text-sm bg-gray-100">
                    <tr className="border-t-2 border-gray-400">
                        <td colSpan={2} className="p-2">المجموع العام<br/>Total Général</td>
                        <td className="p-2">{totals.surface.toFixed(2)}</td>
                        <td className="p-2">{totals.volumeDebritM3.toFixed(2)}</td>
                        <td className="p-2">{totals.nombreOuvriers}</td>
                        <td className="p-2">{totals.nombreBucherons}</td>
                    </tr>
                </tfoot>
            </table>
             {fiches.length === 0 && <p className="text-center mt-4 text-gray-500">Aucune donnée de nettoyage pour la période sélectionnée.</p>}
        </div>
    );
}

