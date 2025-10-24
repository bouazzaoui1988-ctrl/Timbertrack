
"use client"

import type { Convention, Exploitant, Lot, Paiement, Permis, Avenant } from "@/lib/types"

interface PermisDocumentProps {
    permis: Permis | null;
    convention: Convention | null;
    exploitant?: Exploitant | null;
    lots: Lot[];
    paiement?: Paiement | null;
    avenants?: Avenant[];
    circonscriptionUtilisateur?: string;
}

const circonscriptionArabicNames: { [key: string]: string } = {
    "Sidi Ali Benyoub": "سيدي علي بن يوب",
    "Ras El Ma": "رأس الماء",
    "Sidi Bel Abbes": "سيدي بلعباس",
};

export function PermisDocument({ permis, convention, exploitant, lots, paiement, avenants, circonscriptionUtilisateur }: PermisDocumentProps) {
    if (!permis || !convention) {
        return <div className="py-10 text-center">Données du permis ou de la convention manquantes.</div>
    }

    const formatDate = (dateString?: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        // Quick fix for timezone issues
        const userTimezoneOffset = date.getTimezoneOffset() * 60000;
        const adjustedDate = new Date(date.getTime() + userTimezoneOffset);
        return adjustedDate.toLocaleDateString('fr-FR', {day: '2-digit', month: '2-digit', year: 'numeric'});
    }

    const getLotDetails = (lotId: string) => {
        return lots.find(l => l.id === lotId);
    }
    
    const numeroToWords = (num: number): string => {
        if (num === 0) return "zéro";

        const units = ["", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf"];
        const teens = ["dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
        const tens = ["", "dix", "vingt", "trente", "quarante", "cinquante", "soixante", "soixante-dix", "quatre-vingt", "quatre-vingt-dix"];

        const convert = (n: number): string => {
            if (n < 0) return "";
            if (n < 10) return units[n];
            if (n < 20) return teens[n - 10];
            if (n < 100) {
                const ten = Math.floor(n / 10);
                const unit = n % 10;
                if (ten === 7 || ten === 9) {
                    return tens[ten - 1] + (unit === 1 ? " et " : "-") + teens[unit];
                }
                const etOuTiret = (unit === 1 && ten < 8) ? " et " : (unit > 0 ? "-" : "");
                return tens[ten] + (ten === 8 && unit === 0 ? "s" : "") + (unit > 0 ? etOuTiret + units[unit] : "");
            }
            if (n < 1000) {
                const hundred = Math.floor(n / 100);
                const rest = n % 100;
                return (hundred > 1 ? units[hundred] + " " : "") + "cent" + (hundred > 1 && rest === 0 ? "s" : "") + (rest > 0 ? " " + convert(rest) : "");
            }
            if (n < 1000000) {
                const thousand = Math.floor(n / 1000);
                const rest = n % 1000;
                const mille = thousand === 1 ? "mille" : convert(thousand) + " mille";
                return mille + (rest > 0 ? " " + convert(rest) : "");
            }
             if (n < 1000000000) {
                const million = Math.floor(n / 1000000);
                const rest = n % 1000000;
                return convert(million) + " million" + (million > 1 ? "s" : "") + (rest > 0 ? " " + convert(rest) : "");
            }
            return "";
        };

        const integerPart = Math.floor(num);
        const decimalPart = Math.round((num - integerPart) * 100);

        let words = convert(integerPart) + " Dinars Algerien";
        
        if (decimalPart > 0) {
            words += " et " + convert(decimalPart) + " centimes";
        }

        return words.trim().replace(/\s+/g, ' ');
    }

    const totalDelaiProlongation = (avenants || []).reduce((total, av) => total + av.delai, 0);
    const delaiTotal = (convention.delaiInitial || 0) + totalDelaiProlongation;

    const conventionStartDate = new Date(convention.dateLancement);
    const finTravauxDate = new Date(conventionStartDate);
    finTravauxDate.setDate(finTravauxDate.getDate() + delaiTotal);

    const allLotsInPermis = [...new Set(permis.detailsLots.map(dl => getLotDetails(dl.lotId)))];
    
    const lieuFr = circonscriptionUtilisateur || "Sidi Bel Abbès";
    const lieuAr = circonscriptionArabicNames[lieuFr] || "سيدي بلعباس";
    
    const latestAvenant = (avenants && avenants.length > 0)
        ? [...avenants].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
        : null;
        
    const permisTitle = `Permis d'${permis.type.toLowerCase()}`;

    return (
        <div className="bg-white text-black p-2 printable-area max-w-4xl mx-auto font-[Garamond] text-[10pt]">
            <div className="flex">
                <div style={{width: "70%", paddingRight: '0.5rem', paddingTop: '0.5rem', paddingBottom: '0.5rem', paddingLeft:'0.5rem'}}>
                    <div className="text-center font-bold text-[12pt] font-[Sakkal Majalla]">
                        <p>الجمهـــوريـة الجـزائـريــة الديمقـراطيـة الشعبيــة</p>
                        <p>REPUBLIQUE ALGERIENNE DEMOCRATIQUE ET POPULAIRE</p>
                        <p>وزارة الفلاحــة و التنمية الريفيـة</p>
                        <p>MINISTERE DE L’AGRICULTURE ET DU DEVELOPPEMENT RURAL</p>
                        <p>المديرية العامة للغابات</p>
                        <p>DIRECTION GENERALE DES FORETS</p>
                    </div>

                    <div className="text-center font-bold text-[10pt] font-[Sakkal Majalla] -mt-2"> 
                        <div className="font-[Sakkal Majalla] mt-2">
                        <p>السنـــة</p>
                        <p> EXERCICE: <b>{new Date(permis.date).getFullYear()}</b></p>
                        </div>
                    </div>
                     <div className="text-right font-bold font-[Calibri] text-[12pt] -mt-4">
                    </div>

                    <div className="text-center my-2">
                        <h1 className="font-bold text-[16pt] font-[Sakkal Majalla] underline">
                           {permisTitle}
                        </h1>
                    </div>

                    <div className="font-[Sakkal Majalla] text-[11pt] space-y-1">
                       <p className="flex justify-between"><span>Conformément aux clauses du (1) <b>{convention.name}</b></span><span>طبقا لبنود (1)</span></p>
                       <p className="flex justify-between"><span>En date du  <b>{formatDate(convention.dateConvention)} </b></span><span>بتاريخ</span></p>
                       <p className="flex justify-between"><span>Portant cession des produits forestiers suivants(2)</span><span>المتعلق ببيع المنتوجات الغابية التالية(2)</span></p>
                    </div>

                    <div className="my-2">
                        <div className="flex justify-between font-bold font-[Agency FB] text-[12pt]">
                            <p>الكمية</p>
                            <p>الطبـــيعة</p>
                        </div>
                        <table className="w-full border-collapse border border-black text-[9pt]">
                            <thead>
                                <tr className="font-bold text-center font-[Agency FB] text-[10pt]">
                                    <th className="border border-black p-1">الصنف<br/>Catégorie</th>
                                    <th className="border border-black p-1" style={{ writingMode: 'vertical-rl', padding: '8px 4px' }}>خشب عملي<br/>BO(m³)</th>
                                    <th className="border border-black p-1" style={{ writingMode: 'vertical-rl', padding: '8px 4px' }}>خشب صناعي<br/>BI(m³)</th>
                                    <th className="border border-black p-1" style={{ writingMode: 'vertical-rl', padding: '8px 4px' }}>خشب تدفئة<br/>BC(st)</th>
                                    <th className="border border-black p-1" style={{ writingMode: 'vertical-rl', padding: '8px 4px' }}>أعمدة<br/>Perches (U)</th>
                                    <th className="border border-black p-1" style={{ writingMode: 'vertical-rl', padding: '8px 4px' }}>أعمدة صغيرة<br/>Perchettes (U)</th>
                                    <th className="border border-black p-1">N° Lot / Forêt<br/>القطعة/الغابة</th>
                                    <th className="border border-black p-1">Etat du bois<br/>حالة الخشب</th>
                                </tr>
                            </thead>
                            <tbody>
                                {permis.detailsLots.map((detail, index) => {
                                    const lot = getLotDetails(detail.lotId);
                                    return (
                                        <tr key={index} className="text-center font-[Agency FB]">
                                            <td className="border border-black p-1">{lot?.espece}</td>
                                            <td className="border border-black p-1">{(detail.volumeBoisOeuvreM3 || 0).toFixed(2)}</td>
                                            <td className="border border-black p-1">{(detail.volumeBoisIndustrieM3 || 0).toFixed(2)}</td>
                                            <td className="border border-black p-1">{(detail.volumeBoisChauffageStere || 0).toFixed(1)}</td>
                                            <td className="border border-black p-1">{detail.nombrePerches || 0}</td>
                                            <td className="border border-black p-1">{detail.nombrePerchettes || 0}</td>
                                            <td className="border border-black p-1">{lot?.numero} / {lot?.foret}</td>
                                            <td className="border border-black p-1">{lot?.etatBois}</td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>

                    <div className="font-[Sakkal Majalla] text-[11pt] space-y-1">
                       <p className="flex justify-between"><span>Vu la quittance N° <b>{paiement?.codePaiement}</b></span><span>بعد الاطلاع على القسيمة رقم</span></p>
                       <p className="flex justify-between"><span>Du <b>{formatDate(paiement?.datePaiement)}</b></span><span>المؤرخة في</span></p>
                       <p className="flex justify-between"><span>Attestant que M. <b>{exploitant?.name}</b></span><span>التي تثبت بان السيد</span></p>
                       <p className="flex justify-between"><span>a fait accepter ses cautions et satisfait aux paiements exigés du <b>{paiement?.montantPaiement.toLocaleString('fr-DZ')} DZD</b></span><span>قد تحصل على قبول ضماناته و أنه بدفع المبالغ المستحقة</span></p>
                       <p className="text-left">( {numeroToWords(paiement?.montantPaiement || 0)} )</p>

                       <p className="flex justify-between mt-2"><span>Vu le cahier des charges <b></b>{convention.name} du <b></b>{formatDate(convention.dateConvention)}</span><span>نظرا لدفتر الشروط المؤرخ في</span></p>
                       <p className="flex justify-between"><span>Nous, Chef de Circonscription des forets de <b>{lieuFr}</b></span><span>نحن، رئيس مقاطعة الغابات لـ</span></p>
                       <p className="flex justify-between"><span>délivrons au sus nommé</span><span>نمنح للمسمى أعلاه</span></p>
                       <p className="flex justify-between"><span>le permis d’exploiter / d’enlever (3)</span><span>رخصة لاستغلال / لنزع (3)</span></p>
                       <p className="flex justify-between"><span>le présent permis doit être remis au Chef de District des Forets de <b>{lieuFr}</b></span><span>يجب تقديم هذه الرخصة الى رئيس إقليم الغابـــــات لـ</span></p>
                    </div>

                     <div className="flex justify-end mt-4">
                        <div className="text-center font-bold text-[14pt] font-[Sakkal Majalla]">
                            <p>A {lieuFr}, le {formatDate(permis.date)}</p>
                            <p className="underline mt-2">Chef de Circonscription</p>
                        </div>
                    </div>
                </div>

                <div style={{width: "3px", backgroundColor: "black", margin: '0 0.5rem'}}></div>

                
                <div style={{width: "30%", paddingLeft: '0.5rem' , paddingRight :'0.5rem', paddingTop: '0.5rem',paddingBottom: '0.5rem'  }} className="text-[10pt] flex flex-col justify-between">
                    <div>
                        <div className="text-right space-y-1 font-bold font-[Sakkal Majalla]">
                            <p>محافظة الغابات لولاية</p>
                            <p className="text-[12pt]">سيدي بلعباس</p>
                            <p>Conservation des forêt de la wilaya de</p>
                            <p className="text-[12pt]">Sidi Bel Abbès</p>
                        </div>
                        <div className="text-right mt-2 font-bold font-[Sakkal Majalla]">
                            <p>Circonscription des forêt</p>
                            <p>مقاطعة الغابات </p>
                            <p>{lieuAr}</p>                
                        </div>
                        <div className="mt-2 text-right">
                            <div className="flex justify-end">
                                <p className="font-bold font-[Sakkal Majalla] text-[12pt] mr-8"> الغابة Forêt </p>
                                <p className="font-bold font-[Sakkal Majalla] text-[12pt]">البلدية Commune</p>
                            </div>
                            <div className="space-y-1 mt-1 text-[9pt] font-[Sakkal Majalla]">
                            {allLotsInPermis.map(lot => {
                                    if (!lot) return null;
                                    return (
                                        <div key={lot.id} className="flex justify-end">
                                            <p className="w-1/2 text-right pr-2">{lot.foret}</p>
                                            <p className="w-1/2 text-right">{lot.commune}</p>
                                        </div>
                                    )
                            })}
                            </div>
                        </div>
                         <div className="border-2 border-black p-2 mt-2 space-y-1 text-right font-[Calibri]">
                            <p className="flex justify-between"><span>{permis.numero}</span><span className="underline">رقم الرخصة</span></p>
                            <p className="flex justify-between"><span>{paiement?.numeroOrdre} </span><span className="underline">رقم الدفعة</span></p>
                            <p className="flex justify-between"><span>{formatDate(convention.dateLancement)}</span><span className="underline">تاريخ انطلاق الأشغال</span></p>
                            <p className="flex justify-between"><span>{convention.delaiInitial}</span><span className="underline">المدة (عدد الأيام)</span></p>
                            <p className="flex justify-between"><span>{formatDate(finTravauxDate.toISOString())}</span><span className="underline">نهاية الأشغال</span></p>
                        </div>
                         {(avenants && avenants.length > 0) && (
                            <div className="border-2 border-black p-2 mt-2 space-y-1 text-right font-[Calibri] text-red-600">
                                <p className="font-bold underline text-center">معلومات التمديد</p>
                                {latestAvenant && (
                                    <>
                                        <p className="flex justify-between"><span>{latestAvenant.numero}</span><span className="underline">رقم الملحق</span></p>
                                        <p className="flex justify-between"><span>{formatDate(latestAvenant.date)}</span><span className="underline">تاريخ الملحق</span></p>
                                    </>
                                )}
                                <p className="flex justify-between"><span>{totalDelaiProlongation} jours</span><span>مجموع أيام التمديد</span></p>
                                <p className="flex justify-between"><span>{delaiTotal} jours</span><span>المدة الإجمالية الجديدة</span></p>
                                <p className="flex justify-between"><span>{formatDate(finTravauxDate.toISOString())}</span><span>تاريخ نهاية الأشغال الجديد</span></p>
                            </div>
                        )}
                    </div>
                    
                   
                    
                    <div className="text-[9pt] font-[Sakkal Majalla]">
                         <p className="text-right">(1) صفقة أو محضر مناقصة<br/>Marché ou Procès-verbal d’adjudication</p>
                         <p className="text-right">(2) إذا تعلق الأمر بالخشب و ضع النوع و الصنف<br/>Si il s’agit de bois Préciser la catégorie et l’espèce</p>
                         <p className="text-right">(3) اشطب العبارة الغير لائقة<br/>Barrer la mention inutile</p>
                     </div>
                </div>
            </div>
        </div>
    )
}
