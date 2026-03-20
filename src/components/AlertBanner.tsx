"use client";

import type { AlertEvent } from "@/lib/types";

interface AlertBannerProps {
  alert: AlertEvent | null;
}

export default function AlertBanner({ alert }: AlertBannerProps) {
  if (!alert) return null;

  return (
    <div className="bg-[#1a1500] border border-yellow-800/50 rounded-lg px-4 py-3 flex items-start gap-3">
      <span className="text-yellow-500 text-lg mt-0.5">&#9888;</span>
      <div>
        <span className="text-yellow-400 font-bold text-sm">{alert.type}</span>
        <span className="text-gray-300 text-sm ml-2">{alert.message}</span>
      </div>
    </div>
  );
}
