
"use client";

import type { FicheNavette, ShuttleSheetFiche, ShuttleSheetReportData } from "@/lib/types";

const circonscriptionArabicNames: { [key: string]: string } = {
    "Sidi Ali Benyoub": "سيدي علي بن يوب",
    "Ras El Ma": "رأس الماء",
    "Sidi Bel Abbes": "سيدي بلعباس",
};


export function ShuttleSheetDocument({ week, fiches, totals, circonscriptionName }: ShuttleSheetReportData) {

    const formatDate = (dateString?: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const userTimezoneOffset = date.getTimezoneOffset() * 60000;
        const adjustedDate = new Date(date.getTime() + userTimezoneOffset);
        return adjustedDate.toLocaleDateString('fr-FR', {day: '2-digit', month: '2-digit', year: 'numeric'});
    }
    
    const weekNumber = week.match(/N°(\d+)/)?.[1] || '';
    const year = week.match(/(\d{4})/)?.[0] || '';
    const weekPeriod = week.substring(week.indexOf("(du"));
    
    const lieu = circonscriptionName || 'Sidi Bel Abbès';
    const circonscriptionArabe = circonscriptionArabicNames[lieu] || "سيدي بلعباس";


    const Row = ({ fiche }: { fiche: ShuttleSheetFiche }) => {
        const uniqueLots = fiche.lotDetails ? [...new Map(fiche.lotDetails.map(item => [item['id'], item])).values()] : [];

        const totals = fiche.volumes.reduce((acc, v) => {
            acc.bo += v.volumeBoisOeuvreM3 || 0;
            acc.bi += v.volumeBoisIndustrieM3 || 0;
            acc.bc += v.volumeBoisChauffageStere || 0;
            acc.perches += v.nombrePerches || 0;
            acc.perchettes += v.nombrePerchettes || 0;
            return acc;
        }, { bo: 0, bi: 0, bc: 0, perches: 0, perchettes: 0 });

        return (
            <tr className="text-center text-[9pt] align-top">
                <td className="border border-black p-1">{fiche.numeroFicheNavette.split('/')[0] || ''}</td>
                <td className="border border-black p-1">{formatDate(fiche.date)}</td>
                <td className="border border-black p-1">{fiche.numeroPermisColportage}</td>
                <td className="border border-black p-1">{fiche.conventionName}</td>
                <td className="border border-black p-1">{formatDate(fiche.dateConvention)}</td>
                <td className="border border-black p-1">{fiche.exploitantName}</td>
                <td className="border border-black p-1 text-left">
                    {uniqueLots.map(l => <div key={l.id}>{l.foret} / {l.commune} / {l.lieuDit}</div>)}
                </td>
                <td className="border border-black p-1 text-left">
                    {uniqueLots.map(l => <div key={l.id}>{l.etatBois}</div>)}
                </td>
                <td className="border border-black p-1 text-left">
                    {uniqueLots.map(l => <div key={l.id}>{l.espece}</div>)}
                </td>
                <td className="border border-black p-1">{totals.bo.toFixed(2)}</td>
                <td className="border border-black p-1">{totals.bi.toFixed(2)}</td>
                <td className="border border-black p-1">{totals.bc.toFixed(1)}</td>
                <td className="border border-black p-1">{totals.perches}</td>
                <td className="border border-black p-1">{totals.perchettes}</td>
                <td className="border border-black p-1">{fiche.nombreOuvriers}</td>
                <td className="border border-black p-1"></td>
                <td className="border border-black p-1">{fiche.destinationCamion}</td>
                <td className="border border-black p-1">{fiche.matriculeCamion}</td>
                <td className="border border-black p-1"></td>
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
                <div className="text-left font-bold text-gray-700">
                    <p>{lieu} le: {new Date().toLocaleDateString('fr-FR')}</p>
                </div>
                <div className="text-right font-bold">
                    <p>محافظــــة الغابات سيدي بلعباس</p>
                    <p>مقاطعة الغابات {circonscriptionArabe}</p>
                </div>
            </div>

            <div className="flex justify-between items-center mt-4">
                 <div className="text-center flex-1">
                    <p className="text-lg font-bold text-gray-700">البطاقة المتنقلة للخشب</p>
                    <p className="text-xs font-bold text-gray-600">{`الأسبوع من ${weekPeriod.replace('(du ', '').replace(')', '')}`}</p>
                 </div>
                 <div className="font-bold text-xs">الرقم (الاسبوع) : {weekNumber} /{year}</div>
            </div>

            <table className="w-full border-collapse border border-black mt-4 text-[8pt]">
                <thead className="font-bold text-center align-middle">
                    <tr>
                        <td rowSpan={3} className="border border-black p-1">رقم البطاقة المتنقلة<br/>N° Fiche Navette</td>
                        <td rowSpan={3} className="border border-black p-1">تاريخ البطاقة<br/>Date Fiche</td>
                        <td rowSpan={3} className="border border-black p-1">رقم رخصة التجوال<br/>N° Permis Colportage</td>
                        <td rowSpan={2} colSpan={2} className="border border-black p-1">رقم الصفقة أو مقرر عدم المعارضة<br/>N° Convention</td>
                        <td rowSpan={3} className="border border-black p-1">مؤسسة الاستغلال<br/>Exploitant</td>
                        <td rowSpan={3} className="border border-black p-1">الموقع<br/>Lieu</td>
                        <td rowSpan={3} className="border border-black p-1">الطبيعة<br/>Nature</td>
                        <td rowSpan={3} className="border border-black p-1">الصنف<br/>Espèce</td>
                        <td colSpan={5} className="border border-black p-1">الكمية<br/>Volume</td>
                        <td rowSpan={3} className="border border-black p-1">عدد العمال<br/>Ouvriers</td>
                        <td rowSpan={3} className="border border-black p-1">عدد أيام العمل<br/>Jours</td>
                        <td rowSpan={3} className="border border-black p-1">الوجهة<br/>Destination</td>
                        <td rowSpan={3} className="border border-black p-1">لوحة التسجيل<br/>Matricule</td>
                        <td rowSpan={3} className="border border-black p-1">ملاحظة<br/>Obs.</td>
                    </tr>
                    <tr>
                        <td colSpan={2} className="border border-black p-1">خشب عملي<br/>Bois d'oeuvre</td>
                        <td rowSpan={2} className="border border-black p-1">خشب تدفئة<br/>BC (st)</td>
                        <td colSpan={2} className="border border-black p-1">أعمدة<br/>Perches</td>
                    </tr>
                    <tr>
                        <td className="border border-black p-1">رقم<br/>N°</td>
                        <td className="border border-black p-1">تاريخها<br/>Date</td>
                        <td className="border border-black p-1">خشب عملي<br/>BO (m³)</td>
                        <td className="border border-black p-1">خشب صناعي<br/>BI (m³)</td>
                        <td className="border border-black p-1">أعمدة<br/>Perches (U)</td>
                        <td className="border border-black p-1">أعمدة صغرى<br/>Perchettes (U)</td>
                    </tr>
                </thead>
                <tbody>
                    {fiches.map(fiche => <Row key={fiche.id} fiche={fiche} />)}
                </tbody>
                <tfoot className="font-bold text-center text-sm">
                    <tr>
                        <td colSpan={9} className="border border-black p-1">المجموع<br/>Total</td>
                        <td className="border border-black p-1">{(totals.volumeBoisOeuvreM3 || 0).toFixed(2)}</td>
                        <td className="border border-black p-1">{(totals.volumeBoisIndustrieM3 || 0).toFixed(2)}</td>
                        <td className="border border-black p-1">{(totals.volumeBoisChauffageStere || 0).toFixed(1)}</td>
                        <td className="border border-black p-1">{totals.nombrePerches || 0}</td>
                        <td className="border border-black p-1">{totals.nombrePerchettes || 0}</td>
                        <td colSpan={5} className="border border-black p-1"></td>
                    </tr>
                </tfoot>
            </table>
             {fiches.length === 0 && <p className="text-center mt-4 text-gray-500">Aucune fiche navette pour la semaine sélectionnée.</p>}
        </div>
    );
}

