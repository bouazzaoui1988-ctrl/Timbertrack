export type ExploitationLog = {
  id: string;
  location: string;
  woodType: "Pine" | "Oak" | "Maple" | "Birch" | "Walnut";
  quantity: number; // in cubic meters
  date: string;
  recordedBy: string;
};

export type Contractor = {
  id: string;
  name: string;
};

export type Convention = {
  id: string;
  contractorId: string;
  name: string;
  totalVolume: number; // in cubic meters
  exploitedVolume: number; // in cubic meters
};


export const contractors: Contractor[] = [
  { id: "CONT-001", name: "Bois & Cie" },
  { id: "CONT-002", name: "Forêt Pro" },
  { id: "CONT-003", name: "Le Bûcheron" },
];

export const conventions: Convention[] = [
  {
    id: "CONV-001",
    contractorId: "CONT-001",
    name: "Convention 2024 - Forêt Noire",
    totalVolume: 1000,
    exploitedVolume: 450.5,
  },
  {
    id: "CONV-002",
    contractorId: "CONT-002",
    name: "Convention 2024 - Pins Chuchotants",
    totalVolume: 800,
    exploitedVolume: 200.0,
  },
  {
    id: "CONV-003",
    contractorId: "CONT-003",
    name: "Convention 2024 - Crête d'Érable",
    totalVolume: 1200,
    exploitedVolume: 750.8,
  },
  {
    id: "CONV-004",
    contractorId: "CONT-001",
    name: "Convention 2023 - Forêt Noire",
    totalVolume: 900,
    exploitedVolume: 900,
  },
];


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
