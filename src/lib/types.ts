

export type UserRole = 'admin' | 'chefService' | 'chefCirconscription';

export type UserProfile = {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  circonscriptionId?: string; // ID of the circonscription for 'chefCirconscription'
  circonscriptionName?: string;
};

export type Circonscription = {
    id: string;
    name: string;
    communes: string[];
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
  // Optional fields for report generation
  exploitantName?: string;
  lotDetails?: Lot[];
  conventionName?: string;
  dateConvention?: string;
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
  name: string;
  dateConvention: string;
  dateLancement: string;
  montant: number;
  delaiInitial: number;
  dateCloture?: string; // Optional: for client-side calculation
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
}

export type ExploitationReportData = {
    convention?: Convention;
    exploitant?: Exploitant;
    period: string;
    data: AggregatedVolume[];
    totals: {
        volumeBoisOeuvreM3: number;
        volumeBoisIndustrieM3: number;
        volumeBoisChauffageStere: number;
        nombrePerches: number;
        nombrePerchettes: number;
    }
}

export type ShuttleSheetReportData = {
    week: string;
    fiches: FicheNavette[];
    lots: Lot[];
    conventions?: Convention[];
    exploitants?: Exploitant[];
    totals: {
        volumeBoisOeuvreM3: number;
        volumeBoisIndustrieM3: number;
        volumeBoisChauffageStere: number;
        nombrePerches: number;
        nombrePerchettes: number;
    }
}
