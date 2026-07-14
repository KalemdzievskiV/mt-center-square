"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

/** One tier as stored: prices are numbers, or null for a room row that inherits. */
export type InitialTier = {
  guests: number;
  price4h: number | null;
  priceOvernight: number | null;
  price24h: number | null;
};

/** One tier as edited: everything is a string so blank inputs round-trip cleanly. */
type Row = {
  key: string;
  guests: string;
  price4h: string;
  priceOvernight: string;
  price24h: string;
};

let rowSeq = 0;
function newKey() {
  rowSeq += 1;
  return `tier-${rowSeq}`;
}

function toRow(tier: InitialTier): Row {
  return {
    key: newKey(),
    guests: String(tier.guests),
    price4h: tier.price4h === null ? "" : String(tier.price4h),
    priceOvernight: tier.priceOvernight === null ? "" : String(tier.priceOvernight),
    price24h: tier.price24h === null ? "" : String(tier.price24h),
  };
}

const cellClass =
  "w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 " +
  "placeholder:text-ink-400 transition-colors duration-200 focus:border-ink-500 focus:outline-none";

const headClass =
  "text-xs font-medium uppercase tracking-[0.12em] text-ink-500";

/**
 * A repeatable list of guest-count price rows, shared by the room and settings
 * forms. Fully controlled local state, so a failed server action never wipes
 * what the user typed (no need for the `keep()` helpers used by uncontrolled
 * fields elsewhere). Each input reuses the same `name` so the server action can
 * read the rows with `formData.getAll(...)`.
 *
 * `defaultsByGuests` (room form only) shows the inheriting site default as the
 * placeholder for a blank price. `required` makes the three price inputs
 * mandatory (settings rows, which have nothing to inherit from).
 */
export function PriceTierRows({
  initial,
  defaultsByGuests,
  required,
  errorMessage,
}: {
  initial: InitialTier[];
  defaultsByGuests?: Record<
    number,
    { price4h: number; priceOvernight: number; price24h: number }
  >;
  required: boolean;
  errorMessage?: string;
}) {
  const [rows, setRows] = useState<Row[]>(() => initial.map(toRow));

  const update = (key: string, field: keyof Omit<Row, "key">, value: string) =>
    setRows((prev) =>
      prev.map((row) => (row.key === key ? { ...row, [field]: value } : row)),
    );

  const addRow = () =>
    setRows((prev) => [
      ...prev,
      { key: newKey(), guests: "", price4h: "", priceOvernight: "", price24h: "" },
    ]);

  const removeRow = (key: string) =>
    setRows((prev) => prev.filter((row) => row.key !== key));

  const placeholderFor = (guests: string) => {
    if (required) return { price4h: "", priceOvernight: "", price24h: "" };
    const match = defaultsByGuests?.[Number(guests)];
    return {
      price4h: match ? String(match.price4h) : "",
      priceOvernight: match ? String(match.priceOvernight) : "",
      price24h: match ? String(match.price24h) : "",
    };
  };

  return (
    <div>
      {errorMessage && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      {rows.length === 0 ? (
        <p className="text-sm text-ink-500">
          {required
            ? "Add at least one guest-count price."
            : "No custom prices — every guest count uses the site default. Add a row to override."}
        </p>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-[5rem_1fr_1fr_1fr_auto] items-center gap-3 px-0.5">
            <span className={headClass}>Guests</span>
            <span className={headClass}>4 hours</span>
            <span className={headClass}>Overnight</span>
            <span className={headClass}>24 hours</span>
            <span className="sr-only">Remove</span>
          </div>

          {rows.map((row) => {
            const ph = placeholderFor(row.guests);
            return (
              <div
                key={row.key}
                className="grid grid-cols-[5rem_1fr_1fr_1fr_auto] items-center gap-3"
              >
                <input
                  className={cellClass}
                  name="tierGuests"
                  type="number"
                  min={1}
                  max={30}
                  required
                  value={row.guests}
                  onChange={(e) => update(row.key, "guests", e.target.value)}
                />
                <input
                  className={cellClass}
                  name="tierPrice4h"
                  type="number"
                  min={0}
                  required={required}
                  placeholder={ph.price4h}
                  value={row.price4h}
                  onChange={(e) => update(row.key, "price4h", e.target.value)}
                />
                <input
                  className={cellClass}
                  name="tierPriceOvernight"
                  type="number"
                  min={0}
                  required={required}
                  placeholder={ph.priceOvernight}
                  value={row.priceOvernight}
                  onChange={(e) =>
                    update(row.key, "priceOvernight", e.target.value)
                  }
                />
                <input
                  className={cellClass}
                  name="tierPrice24h"
                  type="number"
                  min={0}
                  required={required}
                  placeholder={ph.price24h}
                  value={row.price24h}
                  onChange={(e) => update(row.key, "price24h", e.target.value)}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeRow(row.key)}
                >
                  Remove
                </Button>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4">
        <Button type="button" variant="outline" size="sm" onClick={addRow}>
          Add guest count
        </Button>
      </div>
    </div>
  );
}
