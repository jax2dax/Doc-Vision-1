"use client";

import { useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { deadlineStatus, todayString } from "@/lib/deadlines/status";

const SHOWN = 3;

const LEVEL_TEXT = {
  overdue: "font-semibold text-destructive",
  red: "font-semibold text-destructive",
  amber: "font-medium text-[var(--status-idle)]",
  ok: "text-muted-foreground",
};

const fmt = (d) =>
  new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

/**
 * One file's deadlines, shown inside its row in the Files list:
 * the soonest few, a count of the rest, and a way to re-read the file.
 */
export function FileDeadlines({ dates, onShowAll, onRescan }) {
  const [rescanning, setRescanning] = useState(false);
  const [error, setError] = useState(null);

  const today = todayString();
  const deadlines = dates
    .filter((d) => d.deadline_date)
    .map((d) => ({ ...d, status: deadlineStatus(d.deadline_date, today) }))
    .sort((a, b) => a.status.days - b.status.days);
  const missing = dates.filter((d) => d.kind === "missing").length;
  const rest = deadlines.length - SHOWN;

  async function rescan() {
    setRescanning(true);
    setError(null);
    try {
      await onRescan();
    } catch (err) {
      setError(err.message);
    } finally {
      setRescanning(false);
    }
  }

  return (
    <div className="mt-1.5 text-xs">
      {deadlines.length === 0 ? (
        <p className="text-muted-foreground">
          No due dates found{missing > 0 ? `; ${missing} could not be calculated` : ""}.
        </p>
      ) : (
        <ul className="flex flex-col gap-0.5">
          {deadlines.slice(0, SHOWN).map((d) => {
            const hot = d.status.level === "overdue" || d.status.level === "red";
            return (
              <li key={d.id} className="flex min-w-0 items-baseline gap-2">
                <span className={`flex flex-shrink-0 items-center gap-1 ${LEVEL_TEXT[d.status.level]}`}>
                  {hot && <AlertTriangle className="h-3 w-3 self-center" />}
                  {fmt(d.deadline_date)}
                </span>
                <span className="min-w-0 truncate text-foreground" title={d.label}>
                  {d.label}
                </span>
                <span className={`flex-shrink-0 ${LEVEL_TEXT[d.status.level]}`}>· {d.status.text}</span>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-1 flex flex-wrap items-center gap-x-3 text-muted-foreground">
        {rest > 0 && onShowAll && (
          <button onClick={onShowAll} className="underline underline-offset-2 hover:text-foreground">
            {rest} more due date{rest === 1 ? "" : "s"}
          </button>
        )}
        {onRescan && (
          <button
            onClick={rescan}
            disabled={rescanning}
            className="inline-flex items-center gap-1 underline underline-offset-2 hover:text-foreground disabled:no-underline disabled:opacity-70"
          >
            {rescanning && <Loader2 className="h-3 w-3 animate-spin" />}
            {rescanning ? "Reading dates…" : "Re-read dates"}
          </button>
        )}
        {error && <span className="text-destructive">{error}</span>}
      </div>
    </div>
  );
}
