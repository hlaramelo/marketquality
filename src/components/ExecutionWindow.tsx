"use client";

import type { ExecutionWindowData } from "@/lib/types";

interface ExecutionWindowProps {
  data: ExecutionWindowData;
}

export default function ExecutionWindow({ data }: ExecutionWindowProps) {
  const scoreColor =
    data.score >= 70 ? "text-green-400" : data.score >= 40 ? "text-amber-400" : "text-red-400";

  const rows = [
    {
      label: "Breakouts working?",
      value: data.breakoutsWorking ? "Yes" : "No",
      status: data.breakoutsLabel,
      color: data.breakoutsWorking ? "text-green-400" : "text-red-400",
    },
    {
      label: "Leaders holding?",
      value: data.leadersHolding ? "Yes" : "No",
      status: data.leadersLabel,
      color: data.leadersHolding ? "text-green-400" : "text-red-400",
    },
    {
      label: "Pullbacks bought?",
      value: data.pullbacksBought ? "Yes" : "No",
      status: data.pullbacksLabel,
      color: data.pullbacksBought ? "text-green-400" : "text-red-400",
    },
    {
      label: "Follow-through?",
      value: data.followThrough,
      status: data.followThroughLabel,
      color:
        data.followThrough === "Strong"
          ? "text-green-400"
          : data.followThrough === "Moderate"
          ? "text-amber-400"
          : "text-red-400",
    },
  ];

  return (
    <div className="bg-terminal-panel border border-terminal-border rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm">&#9654;</span>
          <span className="text-sm font-bold text-gray-300 uppercase tracking-wider">
            Execution Window
          </span>
        </div>
        <span className={`text-xl font-bold ${scoreColor}`}>{data.score}</span>
      </div>
      <div className="space-y-2">
        {rows.map((row, i) => (
          <div key={i} className="flex items-center justify-between text-xs">
            <span className="text-gray-500">{row.label}</span>
            <div className="flex items-center gap-2">
              <span className="text-gray-300">{row.value}</span>
              <span className={`font-semibold ${row.color}`}>{row.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
