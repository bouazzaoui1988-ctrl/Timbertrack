export type ExploitationLog = {
  id: string;
  location: string;
  woodType: "Pine" | "Oak" | "Maple" | "Birch" | "Walnut";
  quantity: number; // in cubic meters
  date: string;
  recordedBy: string;
};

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
