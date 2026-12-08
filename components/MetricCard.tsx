// components/MetricCard.tsx
import React from "react";

interface MetricCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  accent?: "blue" | "green" | "amber" | "red";
}

const accentStyles: Record<NonNullable<MetricCardProps["accent"]>, string> = {
  blue: "border-l-blue-600",
  green: "border-l-emerald-600",
  amber: "border-l-amber-500",
  red: "border-l-red-600",
};

export default function MetricCard({
  title,
  value,
  subtitle,
  accent = "blue",
}: MetricCardProps) {
  return (
    <div
      className={`bg-white border border-border border-l-4 ${accentStyles[accent]} p-4 rounded-md shadow-sm`}
    >
      <p className="text-text-muted text-xs font-semibold uppercase tracking-wide mb-1">
        {title}
      </p>
      <p className="text-text text-2xl font-bold">{value}</p>
      {subtitle && <p className="text-text-muted text-xs mt-1">{subtitle}</p>}
    </div>
  );
}
