"use client";

import type { TickerItem } from "@/lib/types";

interface TickerBarProps {
  items: TickerItem[];
}

function TickerItemDisplay({ item }: { item: TickerItem }) {
  const isPositive = item.changePercent >= 0;
  const color = isPositive ? "text-green-400" : "text-red-400";

  return (
    <span className="inline-flex items-center gap-2 px-4 text-xs">
      <span className="text-gray-300 font-semibold">{item.symbol}</span>
      <span className="text-white">{item.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
      <span className={color}>
        {isPositive ? "+" : ""}{item.changePercent.toFixed(2)}%
      </span>
    </span>
  );
}

export default function TickerBar({ items }: TickerBarProps) {
  return (
    <div className="ticker-wrap bg-terminal-bg border-b border-terminal-border py-1.5">
      <div className="ticker-content">
        {/* Duplicate items for seamless scroll */}
        {[...items, ...items].map((item, i) => (
          <TickerItemDisplay key={`${item.symbol}-${i}`} item={item} />
        ))}
      </div>
    </div>
  );
}
