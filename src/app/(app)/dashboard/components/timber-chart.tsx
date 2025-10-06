
"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import type { FicheNavette, Lot } from "@/lib/types"

type TimberChartProps = {
  fiches: FicheNavette[];
  lots: Lot[];
};

export function TimberChart({ fiches, lots }: TimberChartProps) {
    const getLotWoodType = (lotId: string) => {
      return (lots || []).find(l => l.id === lotId)?.espece || 'Inconnu';
    }

    const allVolumes = (fiches || []).flatMap(f => f.volumes || []);
    
    const chartData = allVolumes.reduce((acc, log) => {
        const woodType = getLotWoodType(log.lotId);
        const existing = acc.find(item => item.woodType === woodType);
        const totalVolume = (log.volumeBoisOeuvreM3 || 0) + (log.volumeBoisIndustrieM3 || 0);

        if (existing) {
            existing.quantity += totalVolume;
        } else {
            acc.push({ woodType: woodType, quantity: totalVolume });
        }
        return acc;
    }, [] as { woodType: string; quantity: number }[]).sort((a,b) => b.quantity - a.quantity);

  const chartConfig = {
    quantity: {
      label: "Quantité (m³)",
      color: "hsl(var(--primary))",
    },
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Bois par Type</CardTitle>
        <CardDescription>Quantité totale de bois (BO + BI) exploité par type.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={chartData} margin={{ top: 20, right: 20, bottom: 5, left: 0 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                        dataKey="woodType"
                        tickLine={false}
                        tickMargin={10}
                        axisLine={false}
                    />
                     <YAxis />
                    <ChartTooltip
                        cursor={false}
                        content={<ChartTooltipContent indicator="dot" />}
                    />
                    <Bar dataKey="quantity" fill="var(--color-quantity)" radius={4} />
                 </BarChart>
            </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
