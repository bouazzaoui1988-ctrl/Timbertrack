import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ExploitationLog } from "@/lib/types";
import { Leaf, Sprout, Trees } from "lucide-react";

type StatsCardsProps = {
  logs: ExploitationLog[];
};

export function StatsCards({ logs }: StatsCardsProps) {
  const totalQuantity = logs.reduce((acc, log) => acc + log.quantity, 0);
  const totalLogs = logs.length;

  const woodTypeCounts = logs.reduce((acc, log) => {
    acc[log.woodType] = (acc[log.woodType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const mostCommonWoodType = Object.entries(woodTypeCounts).reduce(
    (a, b) => (b[1] > a[1] ? b : a),
    ["N/A", 0]
  )[0];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Quantité Totale Récoltée
          </CardTitle>
          <Trees className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalQuantity.toFixed(1)} m³</div>
          <p className="text-xs text-muted-foreground">
            provenant de {totalLogs} journaux enregistrés
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Type de Bois le Plus Courant
          </CardTitle>
          <Leaf className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{mostCommonWoodType}</div>
          <p className="text-xs text-muted-foreground">
            Représente {woodTypeCounts[mostCommonWoodType] || 0} sur {totalLogs} journaux
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Activité Récente</CardTitle>
          <Sprout className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">+ {logs.slice(0, 3).length} nouveaux journaux</div>
          <p className="text-xs text-muted-foreground">au cours des 3 derniers jours</p>
        </CardContent>
      </Card>
    </div>
  );
}
