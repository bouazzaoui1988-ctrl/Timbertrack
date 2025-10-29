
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


    const Row = ({ fiche }: { fiche: CleaningFiche }) => {
        const materielsString = (fiche.materiels || []).map(m => `${m.type} (${m.nombre})`).join(', ');

        return (
            <tr className="text-center text-[10pt] align-top border-b border-gray-300">
                <td className="p-2 text-left">
                     <div className="font-medium">{fiche.conventionName}</div>
                     <div className="text-xs">{fiche.exploitantName}</div>
                </td>
                <td className="p-2">{fiche.lotNumero}</td>
                <td className="p-2">{formatDate(fiche.date)}</td>
                <td className="p-2 text-left">{fiche.typeTravaux}</td>
                <td className="p-2">{fiche.surface.toFixed(2)}</td>
                <td className="p-2">{fiche.volumeDebritM3.toFixed(2)}</td>
                <td className="p-2">{fiche.nombreOuvriers}</td>
                <td className="p-2">{fiche.nombreBucherons}</td>
                <td className="p-2 text-left text-xs">{materielsString}</td>
                <td className="p-2 text-left text-xs">{fiche.observations}</td>
            </tr>
        )
    }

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
                        <td className="p-2">تاريخ<br/>Date</td>
                        <td className="p-2">طبيعة الأشغال<br/>Type Travaux</td>
                        <td className="p-2">المساحة (هكتار)<br/>Surface (ha)</td>
                        <td className="p-2">حجم المخلفات (م³)<br/>Vol. Débris (m³)</td>
                        <td className="p-2">عدد العمال<br/>Ouvriers</td>
                        <td className="p-2">عدد الحطابين<br/>Bûcherons</td>
                        <td className="p-2">العتاد المستعمل<br/>Matériels</td>
                        <td className="p-2">ملاحظات<br/>Observations</td>
                    </tr>
                </thead>
                <tbody>
                    {fiches.map(fiche => <Row key={fiche.id} fiche={fiche} />)}
                </tbody>
                <tfoot className="font-bold text-center text-sm bg-gray-100">
                    <tr className="border-t-2 border-gray-400">
                        <td colSpan={4} className="p-2">المجموع<br/>Total</td>
                        <td className="p-2">{totals.surface.toFixed(2)}</td>
                        <td className="p-2">{totals.volumeDebritM3.toFixed(2)}</td>
                        <td className="p-2">{totals.nombreOuvriers}</td>
                        <td className="p-2">{totals.nombreBucherons}</td>
                        <td colSpan={2}></td>
                    </tr>
                </tfoot>
            </table>
             {fiches.length === 0 && <p className="text-center mt-4 text-gray-500">Aucune donnée de nettoyage pour la période sélectionnée.</p>}
        </div>
    );
}
