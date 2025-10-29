
export type UserRole = 'admin' | 'chefService' | 'chefCirconscription';

export type UserProfile = {
  id: string;
  email: string;
  role: UserRole;
  circonscriptionId?: string;
  circonscriptionName?: string; 
  communes?: string[];
};

export type Commune = {
    name: string;
    nameAr: string;
};

export type Circonscription = {
    id: string;
    name: string;
    communes: Commune[];
};

export type VolumeExploiteDetail = {
  lotId: string;
  volumeBoisOeuvreM3: number;
  volumeBoisIndustrieM3: number;
  volumeBoisChauffageStere: number;
  nombrePerches: number;
  nombrePerchettes: number;
}

export type FicheNavette = {
  id: string;
  conventionId?: string; // Optional: for client-side joining
  numeroFicheNavette: string;
  date: string;
  numeroPermisColportage: string;
  nombreOuvriers: number;
  destinationCamion: string;
  typeCamion: string;
  matriculeCamion: string;
  volumes: VolumeExploiteDetail[];
  recordedBy: string;
};

export type MaterielNettoyage = {
  type: string;
  nombre: number;
};

export type FicheNettoyage = {
  id: string;
  conventionId: string;
  lotId: string;
  date: string;
  typeTravaux: string;
  surface: number; // in hectares
  volumeDebritM3: number; // in cubic meters
  observations: string;
  recordedBy: string;
  nombreOuvriers: number;
  nombreBucherons: number;
  materiels: MaterielNettoyage[];
};


export type Exploitant = {
  id: string;
  name: string;
};

export type Lot = {
  id: string;
  conventionId: string;
  numero: string;
  commune: string;
  foret: string;
  lieuDit: string;
  espece: "Pin d'Alep" | "Eucalyptus" | "Chêne vert";
  volumeBoisOeuvreM3: number;
  volumeBoisIndustrieM3: number;
  volumeBoisChauffageStere: number;
  nombrePerches: number;
  nombrePerchettes: number;
  etatBois: string;
};


export type Convention = {
  id: string;
  exploitantId: string;
  circonscriptionId: string;
  name: string;
  dateConvention: string;
  dateLancement: string;
  montant: number;
  delaiInitial: number;
};

export type Avenant = {
  id: string;
  conventionId?: string;
  numero: string;
  date: string;
  delai: number;
  observation: string;
};

export type Paiement = {
  id: string;
  conventionId?: string; // Optional: for client-side joining
  numeroOrdre: string;
  datePaiement: string;
  montantPaiement: number;
  codePaiement: string;
};

export type PermisLotDetail = {
  lotId: string;
  volumeBoisOeuvreM3: number;
  volumeBoisIndustrieM3: number;
  volumeBoisChauffageStere: number;
  nombrePerches: number;
  nombrePerchettes: number;
}

export type Permis = {
  id: string;
  conventionId?: string; // Optional: for client-side joining
  numero: string;
  type: 'Exploiter' | 'Enlever';
  date: string;
  paiementId: string;
  detailsLots: PermisLotDetail[];
  isAvenant?: boolean;
};

// This is deprecated, use FicheNavette instead
export type ExploitationLog = {
  id: string;
  lotId: string;
  woodType: "Pin d'Alep" | "Eucalyptus" | "Chêne vert";
  quantity: number; // in cubic meters
  date: string;
  recordedBy: string;
};

export type AggregatedVolume = {
    lotId: string;
    lotNumero: string;
    lotForet: string;
    conventionName: string;
    conventionDate?: string;
    espece: string;
    volumeBoisOeuvreM3: number;
    volumeBoisIndustrieM3: number;
    volumeBoisChauffageStere: number;
    nombrePerches: number;
    nombrePerchettes: number;
};

export type FinancialSummaryData = {
    exploitantName: string;
    conventionName: string;
    paiements: {
        numeroOrdre: string;
        date: string;
        montant: number;
    }[];
    totalPaye: number;
    montantConvention: number;
};


export type ExploitationReportData = {
    period: string;
    reportDate: string;
    data: AggregatedVolume[];
    totals: Omit<AggregatedVolume, 'lotId' | 'lotNumero' | 'lotForet' | 'conventionName' | 'conventionDate' | 'espece'>;
    financials: FinancialSummaryData[];
    circonscriptionName?: string;
};

export interface ShuttleSheetFiche extends FicheNavette {
    exploitantName: string;
    lotDetails: Lot[];
    conventionName: string;
    dateConvention: string;
}
export type ShuttleSheetReportData = {
    week: string;
    reportDate: string;
    fiches: ShuttleSheetFiche[];
    totals: Omit<AggregatedVolume, 'lotId' | 'lotNumero' | 'lotForet' | 'conventionName' | 'conventionDate' | 'espece'>;
    circonscriptionName?: string;
}

export interface CleaningFiche extends FicheNettoyage {
    conventionName: string;
    exploitantName: string;
    lotNumero: string;
}

export type CleaningReportData = {
    period: string;
    reportDate: string;
    fiches: CleaningFiche[];
    totals: {
        surface: number;
        volumeDebritM3: number;
        nombreOuvriers: number;
        nombreBucherons: number;
    };
    circonscriptionName?: string;
};

type SummaryRow = {
  prevu: number;
  autorise: number;
  realise: number;
};

export type LotSummary = {
  lotNumero: string;
  bo: SummaryRow;
  bi: SummaryRow;
  bc: SummaryRow;
  perches: SummaryRow;
  perchettes: SummaryRow;
};

export type ConventionStatusData = {
  conventionName: string;
  dateLancement: string;
  delaiInitial: number;
  exploitantName: string;
  circonscriptionName?: string;
  lotsSummary: LotSummary[];
  financialSummary: {
    montantConvention: number;
    totalPaye: number;
    resteAPayer: number;
    paiements: {
        numeroOrdre: string;
        date: string;
        montant: number;
    }[];
  };
}
