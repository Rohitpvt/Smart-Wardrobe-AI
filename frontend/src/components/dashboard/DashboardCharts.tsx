"use client";

import React from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { m } from "framer-motion";
import { CategoryDistribution, SeasonDistribution } from "@/types/dashboard";
import { fadeUp, staggerContainer as stagger } from "@/lib/animations";

const COLORS = ["#101010", "#4A4741", "#8A8781", "#DCD9D3"];

const tooltipStyle = {
  backgroundColor: "#EFEDE8",
  borderColor: "rgba(16,16,16,0.14)",
  borderRadius: "0px",
  color: "#101010",
  fontSize: "12px",
  boxShadow: "none",
};

interface DashboardChartsProps {
  data: any;
  trendData: any;
}

export default function DashboardCharts({ data, trendData }: DashboardChartsProps) {
  return (
    <m.section variants={stagger} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Category Distribution */}
      <m.div variants={fadeUp} className="rounded-none p-5 sm:p-6 bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] min-w-0">
        <h3 className="font-heading text-xs font-bold text-[#101010] uppercase tracking-[0.16em] mb-6">Category Distribution</h3>
        <div className="h-[240px] sm:h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data.category_distribution} dataKey="count" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={85} paddingAngle={4} strokeWidth={0}>
                {data.category_distribution.map((entry: CategoryDistribution, index: number) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <RechartsTooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap gap-3 mt-4">
          {data.category_distribution.slice(0, 4).map((entry: CategoryDistribution, i: number) => (
            <div key={i} className="flex items-center gap-2 text-xs text-[#4A4741]">
              <div className="w-2.5 h-2.5 rounded-none" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
              {entry.name}
            </div>
          ))}
        </div>
      </m.div>

      {/* Color Distribution */}
      <m.div variants={fadeUp} className="rounded-none p-5 sm:p-6 bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] min-w-0">
        <h3 className="font-heading text-xs font-bold text-[#101010] uppercase tracking-[0.16em] mb-6">Color Palette</h3>
        <div className="h-[240px] sm:h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.color_distribution} barCategoryGap="20%">
              <CartesianGrid stroke="rgba(16,16,16,0.14)" vertical={false} />
              <XAxis dataKey="name" stroke="#8A8781" fontSize={11} axisLine={{ stroke: "rgba(16,16,16,0.14)" }} tickLine={false} />
              <YAxis stroke="#8A8781" fontSize={11} axisLine={false} tickLine={false} allowDecimals={false} />
              <RechartsTooltip cursor={{ fill: "rgba(16,16,16,0.05)" }} contentStyle={tooltipStyle} />
              <Bar dataKey="count" radius={[0, 0, 0, 0]} fill="#101010" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </m.div>

      {/* Season Distribution */}
      <m.div variants={fadeUp} className="rounded-none p-5 sm:p-6 bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] min-w-0">
        <h3 className="font-heading text-xs font-bold text-[#101010] uppercase tracking-[0.16em] mb-6">Season Breakdown</h3>
        <div className="h-[240px] sm:h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data.season_distribution} dataKey="count" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={85} paddingAngle={3} strokeWidth={0}>
                {data.season_distribution.map((entry: SeasonDistribution, index: number) => (
                  <Cell key={`cell-${index}`} fill={COLORS[(index + 1) % COLORS.length]} />
                ))}
              </Pie>
              <RechartsTooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap gap-3 mt-4">
          {data.season_distribution.slice(0, 4).map((entry: SeasonDistribution, i: number) => (
            <div key={i} className="flex items-center gap-2 text-xs text-[#4A4741]">
              <div className="w-2.5 h-2.5 rounded-none" style={{ backgroundColor: COLORS[(i + 1) % COLORS.length] }} />
              {entry.name}
            </div>
          ))}
        </div>
      </m.div>

      {/* AI Confidence Trend */}
      <m.div variants={fadeUp} className="rounded-none p-5 sm:p-6 bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] min-w-0">
        <h3 className="font-heading text-xs font-bold text-[#101010] uppercase tracking-[0.16em] mb-6">AI Confidence Trend</h3>
        <div className="h-[240px] sm:h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData || []}>
              <CartesianGrid stroke="rgba(16,16,16,0.14)" vertical={false} />
              <XAxis dataKey="date" stroke="#8A8781" fontSize={11} axisLine={{ stroke: "rgba(16,16,16,0.14)" }} tickLine={false} />
              <YAxis stroke="#8A8781" fontSize={11} domain={[0, 100]} axisLine={false} tickLine={false} />
              <RechartsTooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="average_confidence" stroke="#101010" strokeWidth={2} dot={{ fill: "#101010", r: 3, strokeWidth: 0 }} activeDot={{ fill: "#101010", r: 5, strokeWidth: 2, stroke: "#EFEDE8" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </m.div>
    </m.section>
  );
}
