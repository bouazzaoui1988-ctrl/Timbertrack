
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { FicheNavette } from "@/lib/types";
import { Leaf, Sprout, Trees, Logs, Palmtree } from "lucide-react";

type StatsCardsProps = {
  fiches: FicheNavette[];
};

export function StatsCards({ fiches }: StatsCardsProps) {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const fichesThisMonth = (fiches || []).filter(fiche => {
    const ficheDate = new Date(fiche.date);
    return ficheDate.getMonth() === currentMonth && ficheDate.getFullYear() === currentYear;
  });

  const volumesThisMonth = fichesThisMonth.flatMap(f => f.volumes || []);

  const totals = {
    bo: volumesThisMonth.reduce((acc, v) => acc + (v.volumeBoisOeuvreM3 || 0), 0),
    bi: volumesThisMonth.reduce((acc, v) => acc + (v.volumeBoisIndustrieM3 || 0), 0),
    bc: volumesThisMonth.reduce((acc, v) => acc + (v.volumeBoisChauffageStere || 0), 0),
    perches: volumesThisMonth.reduce((acc, v) => acc + (v.nombrePerches || 0), 0),
    perchettes: volumesThisMonth.reduce((acc, v) => acc + (v.nombrePerchettes || 0), 0),
  };
  
  const monthName = now.toLocaleString('fr-FR', { month: 'long' });

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Bois d'Oeuvre (Mois)
          </CardTitle>
          <Trees className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totals.bo.toFixed(2)} m³</div>
          <p className="text-xs text-muted-foreground">
            Total pour {monthName}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Bois d'Industrie (Mois)
          </CardTitle>
          <Logs className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totals.bi.toFixed(2)} m³</div>
           <p className="text-xs text-muted-foreground">
            Total pour {monthName}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Bois de Chauffage (Mois)</CardTitle>
          <Sprout className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totals.bc.toFixed(1)} st</div>
          <p className="text-xs text-muted-foreground">
           Total pour {monthName}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Perches (Mois)</CardTitle>
          <Palmtree className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totals.perches}</div>
           <p className="text-xs text-muted-foreground">
            Total pour {monthName}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Perchettes (Mois)</CardTitle>
          <Leaf className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totals.perchettes}</div>
           <p className="text-xs text-muted-foreground">
            Total pour {monthName}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
