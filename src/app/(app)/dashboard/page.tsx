
"use client";

import { StatsCards } from "./components/stats-cards";
import { ExploitationTable } from "./components/exploitation-table";
import { TimberChart } from "./components/timber-chart";
import { ExploitationMap } from "./components/exploitation-map";
import { useCollection, useFirestore } from "@/firebase";
import { collection } from "firebase/firestore";
import type { Convention, Exploitant, Lot, ExploitationLog } from "@/lib/types";
import { ContractorOverview } from "./components/contractor-overview";

export default function DashboardPage() {
    const firestore = useFirestore();

    const { data: exploitationLogs } = useCollection<ExploitationLog>(collection(firestore, 'exploitationLogs'));
    const { data: conventions } = useCollection<Convention>(collection(firestore, 'conventions'));
    const { data: exploitants } = useCollection<Exploitant>(collection(firestore, 'exploitants'));
    const { data: lots } = useCollection<Lot>(collection(firestore, 'lots'));

  return (
    <div className="flex flex-col gap-8">
      <StatsCards logs={exploitationLogs || []} />
      <ContractorOverview conventions={conventions || []} exploitants={exploitants || []} lots={lots || []} />
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ExploitationTable logs={exploitationLogs || []} />
        </div>
        <div className="lg:col-span-2">
          <TimberChart logs={exploitationLogs || []} />
        </div>
      </div>
      <div>
        <ExploitationMap />
      </div>
    </div>
  );
}
