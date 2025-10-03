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
import type { ExploitationLog } from "@/lib/types"

type TimberChartProps = {
  logs: ExploitationLog[];
};

export function TimberChart({ logs }: TimberChartProps) {
    const chartData = logs.reduce((acc, log) => {
        const existing = acc.find(item => item.woodType === log.woodType);
        if (existing) {
            existing.quantity += log.quantity;
        } else {
            acc.push({ woodType: log.woodType, quantity: log.quantity });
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
        <CardDescription>Quantité totale de bois exploité par type de bois.</CardDescription>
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
