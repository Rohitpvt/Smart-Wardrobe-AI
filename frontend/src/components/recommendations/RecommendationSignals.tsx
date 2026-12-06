"use client";

import { RecommendationSignals as SignalsType } from "@/types/recommendations";

interface Props {
  signals: SignalsType;
}

export function RecommendationSignals({ signals }: Props) {
  const signalData = [
    { label: "Style Match", value: signals.style_alignment, color: "bg-[#101010]" },
    { label: "Weather Match", value: signals.weather_alignment, color: "bg-[#2E2E2E]" },
    { label: "Rotation Benefit", value: signals.rotation_benefit, color: "bg-[#4A4741]" },
    { label: "Seasonal Match", value: signals.seasonal_alignment, color: "bg-[#101010]" }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
      {signalData.map((signal, idx) => (
        <div key={idx} className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#4A4741]">{signal.label}</span>
            <span className="text-[#101010] font-semibold">{signal.value}%</span>
          </div>
          <div className="h-1.5 w-full bg-[#DCD9D3] rounded-none overflow-hidden">
            <div 
              className={`h-full ${signal.color} rounded-none transition-all duration-1000 ease-out`}
              style={{ width: `${signal.value}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
