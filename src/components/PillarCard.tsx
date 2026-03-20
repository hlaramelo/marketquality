"use client";

interface MetricRow {
  label: string;
  value: string | number;
  status: string;
  statusColor: "green" | "red" | "amber" | "blue" | "gray";
}

interface PillarCardProps {
  icon: string;
  title: string;
  score: number;
  metrics: MetricRow[];
}

const statusColors: Record<string, string> = {
  green: "text-green-400",
  red: "text-red-400",
  amber: "text-amber-400",
  blue: "text-blue-400",
  gray: "text-gray-400",
};

export default function PillarCard({ icon, title, score, metrics }: PillarCardProps) {
  const scoreColor =
    score >= 70 ? "text-green-400" : score >= 40 ? "text-amber-400" : "text-red-400";

  return (
    <div className="bg-terminal-panel border border-terminal-border rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm">{icon}</span>
          <span className="text-sm font-bold text-gray-300 uppercase tracking-wider">{title}</span>
        </div>
        <span className={`text-xl font-bold ${scoreColor}`}>{score}</span>
      </div>
      <div className="space-y-2">
        {metrics.map((metric, i) => (
          <div key={i} className="flex items-center justify-between text-xs">
            <span className="text-gray-500">{metric.label}</span>
            <div className="flex items-center gap-2">
              <span className="text-gray-300">{metric.value}</span>
              <span className={`font-semibold ${statusColors[metric.statusColor]}`}>
                {metric.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
