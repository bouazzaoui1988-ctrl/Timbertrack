
"use client";

import { StatsCards } from "./components/stats-cards";
import { ExploitationTable } from "./components/exploitation-table";
import { TimberChart } from "./components/timber-chart";
import { ExploitationMap } from "./components/exploitation-map";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query } from "firebase/firestore";
import type { Convention, Exploitant, Lot, ExploitationLog } from "@/lib/types";
import { ContractorOverview } from "./components/contractor-overview";
import * as React from "react";

export default function DashboardPage() {
    const firestore = useFirestore();

    const exploitationLogsQuery = useMemoFirebase(() => 
      firestore ? query(collection(firestore, 'exploitationLogs')) : null
    , [firestore]);
    const { data: exploitationLogs } = useCollection<ExploitationLog>(exploitationLogsQuery);

    const conventionsQuery = useMemoFirebase(() =>
      firestore ? query(collection(firestore, 'conventions')) : null
    , [firestore]);
    const { data: conventions } = useCollection<Convention>(conventionsQuery);

    const exploitantsQuery = useMemoFirebase(() =>
      firestore ? query(collection(firestore, 'exploitants')) : null
    , [firestore]);
    const { data: exploitants } = useCollection<Exploitant>(exploitantsQuery);

    // This query is expensive, it fetches all lots from all conventions.
    // In a real application, you might want to reconsider this approach.
    const lotsQuery = useMemoFirebase(() => 
        firestore ? query(collection(firestore, 'lots')) : null
    , [firestore]);
    const { data: lots } = useCollection<Lot>(lotsQuery);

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

