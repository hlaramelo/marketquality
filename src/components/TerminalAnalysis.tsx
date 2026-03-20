"use client";

interface TerminalAnalysisProps {
  analysis: string;
  suggestedAction: string;
  timestamp: string;
}

export default function TerminalAnalysis({
  analysis,
  suggestedAction,
  timestamp,
}: TerminalAnalysisProps) {
  const updatedDate = new Date(timestamp);
  const formatted = updatedDate.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZoneName: "short",
  });

  return (
    <div className="bg-terminal-panel border border-terminal-border rounded-lg p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-gray-400">&gt;</span>
          <span className="text-sm font-bold text-gray-300 uppercase tracking-wider">
            Terminal Analysis
          </span>
          <span className="text-[10px] text-gray-600 ml-2">AI-generated market assessment</span>
        </div>
        <span className="text-[10px] text-red-400/60">Updated {formatted}</span>
      </div>
      <div className="space-y-3 text-sm leading-relaxed">
        <p className="text-gray-300">
          <span className="text-amber-400 font-bold">
            {analysis.split(".")[0]}.
          </span>{" "}
          {analysis.split(".").slice(1).join(".")}
        </p>
        <p className="text-gray-400 italic">{suggestedAction}</p>
      </div>
      <div className="mt-4 pt-3 border-t border-terminal-border flex items-center justify-between text-[10px] text-gray-600">
        <span>Data: Perplexity Finance (live) | Auto-refresh: 45s |</span>
        <span>Not financial advice</span>
      </div>
    </div>
  );
}
