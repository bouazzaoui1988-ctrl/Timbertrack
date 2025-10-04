

export type ExploitationLog = {
  id: string;
  location: string;
  woodType: "Pine" | "Oak" | "Maple" | "Birch" | "Walnut";
  quantity: number; // in cubic meters
  date: string;
  recordedBy: string;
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
  espece: string;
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
  date: string;
  montant: number;
  delaiInitial: number;
};

export type Paiement = {
  id: string;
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
  numero: string;
  type: 'Exploiter' | 'Enlever';
  date: string;
  paiementId: string;
  detailsLots: PermisLotDetail[];
};
