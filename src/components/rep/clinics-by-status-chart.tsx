"use client";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const COLORS = ["hsl(173 58% 39%)", "hsl(199 89% 48%)", "hsl(215 16% 47%)"];

type ChartDatum = { status: string; count: number };

export function ClinicsByStatusChart({ data }: { data: ChartDatum[] }) {
  const total = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Clinics by status</CardTitle>
        <CardDescription>
          {total > 0
            ? `${total} clinics in your book`
            : "Add clinics to see distribution"}
        </CardDescription>
      </CardHeader>
      <CardContent className="h-72">
        {total > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={({ status, count }) => `${status}: ${count}`}
              >
                {data.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <p className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No data yet
          </p>
        )}
      </CardContent>
    </Card>
  );
}
