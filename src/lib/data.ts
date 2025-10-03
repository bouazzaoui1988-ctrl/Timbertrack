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
  volume: number;
};

export type Convention = {
  id: string;
  exploitantId: string;
  name: string;
  totalVolume: number; // in cubic meters
  exploitedVolume: number; // in cubic meters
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
    totalVolume: 1000,
    exploitedVolume: 450.5,
    date: "2024-01-15",
    montant: 50000,
    delai: "2024-12-31",
  },
  {
    id: "CONV-002",
    exploitantId: "EXP-002",
    name: "Convention 2024 - Pins Chuchotants",
    totalVolume: 800,
    exploitedVolume: 200.0,
    date: "2024-02-01",
    montant: 40000,
    delai: "2024-10-31",
  },
  {
    id: "CONV-003",
    exploitantId: "EXP-003",
    name: "Convention 2024 - Crête d'Érable",
    totalVolume: 1200,
    exploitedVolume: 750.8,
    date: "2024-03-20",
    montant: 65000,
    delai: "2025-03-19",
  },
  {
    id: "CONV-004",
    exploitantId: "EXP-001",
    name: "Convention 2023 - Forêt Noire",
    totalVolume: 900,
    exploitedVolume: 900,
    date: "2023-01-20",
    montant: 48000,
    delai: "2023-12-31",
  },
];

export const lots: Lot[] = [
    { id: 'LOT-001', conventionId: 'CONV-001', numero: 'A-101', volume: 150 },
    { id: 'LOT-002', conventionId: 'CONV-001', numero: 'A-102', volume: 200 },
    { id: 'LOT-003', conventionId: 'CONV-001', numero: 'A-103', volume: 100.5 },
    { id: 'LOT-004', conventionId: 'CONV-002', numero: 'B-201', volume: 200 },
    { id: 'LOT-005', conventionId: 'CONV-003', numero: 'C-301', volume: 300 },
    { id: 'LOT-006', conventionId: 'CONV-003', numero: 'C-302', volume: 450.8 },
    { id: 'LOT-007', conventionId: 'CONV-004', numero: 'D-401', volume: 500 },
    { id: 'LOT-008', conventionId: 'CONV-004', numero: 'D-402', volume: 400 },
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
