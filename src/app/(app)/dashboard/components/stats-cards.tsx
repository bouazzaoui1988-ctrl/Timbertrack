import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ExploitationLog } from "@/lib/data";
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
            Total Quantity Harvested
          </CardTitle>
          <Trees className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalQuantity.toFixed(1)} m³</div>
          <p className="text-xs text-muted-foreground">
            from {totalLogs} recorded logs
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Most Common Wood Type
          </CardTitle>
          <Leaf className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{mostCommonWoodType}</div>
          <p className="text-xs text-muted-foreground">
            Represents {woodTypeCounts[mostCommonWoodType] || 0} of {totalLogs} logs
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Recent Activity</CardTitle>
          <Sprout className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">+ {logs.slice(0, 3).length} new logs</div>
          <p className="text-xs text-muted-foreground">in the last 3 days</p>
        </CardContent>
      </Card>
    </div>
  );
}
