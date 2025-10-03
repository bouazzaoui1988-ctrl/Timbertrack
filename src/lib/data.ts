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
  etatBois: "Sur pied" | "Abattu";
};


export type Convention = {
  id: string;
  exploitantId: string;
  name: string;
  date: string;
  montant: number;
  delai: string;
};


export const exploitants: Exploitant[] = [
  { id: "EXP-001", name: "Bois & Cie" },
  { id: "EXP-002", name: "Forêt Pro" },
  { id: "EXP-003", name: "Le Bûcheron" },
];

export const conventions: Convention[] = [
  {
    id: "CONV-001",
    exploitantId: "EXP-001",
    name: "Convention 2024 - Forêt Noire",
    date: "2024-01-15",
    montant: 50000,
    delai: "2024-12-31",
  },
  {
    id: "CONV-002",
    exploitantId: "EXP-002",
    name: "Convention 2024 - Pins Chuchotants",
    date: "2024-02-01",
    montant: 40000,
    delai: "2024-10-31",
  },
  {
    id: "CONV-003",
    exploitantId: "EXP-003",
    name: "Convention 2024 - Crête d'Érable",
    date: "2024-03-20",
    montant: 65000,
    delai: "2025-03-19",
  },
  {
    id: "CONV-004",
    exploitantId: "EXP-001",
    name: "Convention 2023 - Forêt Noire",
    date: "2023-01-20",
    montant: 48000,
    delai: "2023-12-31",
  },
];

export const lots: Lot[] = [
    { id: 'LOT-001', conventionId: 'CONV-001', numero: 'A-101', commune: 'Strasbourg', foret: 'Forêt Noire', lieuDit: 'Parcelle 12', espece: 'Chêne', volumeBoisOeuvreM3: 120, volumeBoisIndustrieM3: 30, volumeBoisChauffageStere: 10, nombrePerches: 50, nombrePerchettes: 100, etatBois: 'Sur pied' },
    { id: 'LOT-002', conventionId: 'CONV-001', numero: 'A-102', commune: 'Strasbourg', foret: 'Forêt Noire', lieuDit: 'Parcelle 15', espece: 'Hêtre', volumeBoisOeuvreM3: 150, volumeBoisIndustrieM3: 50, volumeBoisChauffageStere: 20, nombrePerches: 70, nombrePerchettes: 120, etatBois: 'Abattu' },
    { id: 'LOT-003', conventionId: 'CONV-001', numero: 'A-103', commune: 'Colmar', foret: 'Forêt de la Robertsau', lieuDit: 'Secteur Nord', espece: 'Pin', volumeBoisOeuvreM3: 80, volumeBoisIndustrieM3: 20.5, volumeBoisChauffageStere: 5, nombrePerches: 40, nombrePerchettes: 80, etatBois: 'Sur pied' },
    { id: 'LOT-004', conventionId: 'CONV-002', numero: 'B-201', commune: 'Mulhouse', foret: 'Pins Chuchotants', lieuDit: 'Clairière Ouest', espece: 'Pin Sylvestre', volumeBoisOeuvreM3: 200, volumeBoisIndustrieM3: 0, volumeBoisChauffageStere: 0, nombrePerches: 0, nombrePerchettes: 0, etatBois: 'Sur pied' },
    { id: 'LOT-005', conventionId: 'CONV-003', numero: 'C-301', commune: 'Nancy', foret: 'Crête d\'Érable', lieuDit: 'Mont-Sud', espece: 'Érable', volumeBoisOeuvreM3: 300, volumeBoisIndustrieM3: 0, volumeBoisChauffageStere: 0, nombrePerches: 0, nombrePerchettes: 0, etatBois: 'Abattu' },
    { id: 'LOT-006', conventionId: 'CONV-003', numero: 'C-302', commune: 'Metz', foret: 'Forêt Domaniale', lieuDit: 'La sapinière', espece: 'Sapin', volumeBoisOeuvreM3: 450.8, volumeBoisIndustrieM3: 0, volumeBoisChauffageStere: 0, nombrePerches: 0, nombrePerchettes: 0, etatBois: 'Sur pied' },
    { id: 'LOT-007', conventionId: 'CONV-004', numero: 'D-401', commune: 'Strasbourg', foret: 'Forêt Noire', lieuDit: 'Parcelle 1', espece: 'Chêne', volumeBoisOeuvreM3: 500, volumeBoisIndustrieM3: 0, volumeBoisChauffageStere: 0, nombrePerches: 0, nombrePerchettes: 0, etatBois: 'Abattu' },
    { id: 'LOT-008', conventionId: 'CONV-004', numero: 'D-402', commune: 'Strasbourg', foret: 'Forêt Noire', lieuDit: 'Parcelle 2', espece: 'Hêtre', volumeBoisOeuvreM3: 400, volumeBoisIndustrieM3: 0, volumeBoisChauffageStere: 0, nombrePerches: 0, nombrePerchettes: 0, etatBois: 'Abattu' },
]


export const exploitationLogs: ExploitationLog[] = [
  {
    id: "LOG-001",
    location: "Blackwood Forest",
    woodType: "Oak",
    quantity: 15.5,
    date: "2024-07-15",
    recordedBy: "John Doe",
  },
  {
    id: "LOG-002",
    location: "Whispering Pines",
    woodType: "Pine",
    quantity: 22.0,
    date: "2024-07-14",
    recordedBy: "Jane Smith",
  },
  {
    id: "LOG-003",
    location: "Maple Ridge",
    woodType: "Maple",
    quantity: 12.3,
    date: "2024-07-14",
    recordedBy: "John Doe",
  },
  {
    id: "LOG-004",
    location: "Birchwood Grove",
    woodType: "Birch",
    quantity: 8.7,
    date: "2024-07-13",
    recordedBy: "Emily White",
  },
  {
    id: "LOG-005",
    location: "Blackwood Forest",
    woodType: "Walnut",
    quantity: 5.2,
    date: "2024-07-12",
    recordedBy: "Jane Smith",
  },
  {
    id: "LOG-006",
    location: "Whispering Pines",
    woodType: "Pine",
    quantity: 18.9,
    date: "2024-07-11",
    recordedBy: "John Doe",
  },
    {
    id: "LOG-007",
    location: "Sunken Valley",
    woodType: "Oak",
    quantity: 25.1,
    date: "2024-07-10",
    recordedBy: "Michael Brown",
  },
  {
    id: "LOG-008",
    location: "Maple Ridge",
    woodType: "Maple",
    quantity: 14.0,
    date: "2024-07-09",
    recordedBy: "Emily White",
  },
];
