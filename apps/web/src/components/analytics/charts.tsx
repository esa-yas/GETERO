"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { headcountSeries, moduleUsage, revenueSeries } from "@/lib/mock-data";

const PIE_COLORS = ["#0D9488", "#2DD4BF", "#64748B", "#94A3B8", "#134E4A"];

export function RevenueChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue & pipeline</CardTitle>
        <CardDescription>Monthly booked revenue vs open pipeline ($k)</CardDescription>
      </CardHeader>
      <CardContent className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={revenueSeries}>
            <defs>
              <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0D9488" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(148,163,184,0.15)" vertical={false} />
            <XAxis dataKey="month" stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{
                background: "#0f172a",
                border: "1px solid #1e293b",
                borderRadius: 8,
              }}
            />
            <Area type="monotone" dataKey="pipeline" stroke="#64748B" fill="transparent" strokeWidth={2} />
            <Area type="monotone" dataKey="revenue" stroke="#0D9488" fill="url(#rev)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function HeadcountChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>People movement</CardTitle>
        <CardDescription>Hires vs attrition</CardDescription>
      </CardHeader>
      <CardContent className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={headcountSeries}>
            <CartesianGrid stroke="rgba(148,163,184,0.15)" vertical={false} />
            <XAxis dataKey="month" stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{
                background: "#0f172a",
                border: "1px solid #1e293b",
                borderRadius: 8,
              }}
            />
            <Bar dataKey="hires" fill="#0D9488" radius={[4, 4, 0, 0]} />
            <Bar dataKey="attrition" fill="#64748B" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function ModuleUsageChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Module engagement</CardTitle>
        <CardDescription>Share of weekly active usage</CardDescription>
      </CardHeader>
      <CardContent className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={moduleUsage} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
              {moduleUsage.map((_, index) => (
                <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "#0f172a",
                border: "1px solid #1e293b",
                borderRadius: 8,
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
