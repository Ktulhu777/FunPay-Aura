import { useState, useEffect, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import type { Settings } from "./model";
import type { Entry } from "./storage";
export type Props = {
  s: Settings;
  set: (p: Partial<Settings>) => void;
  items: Entry[];
  refresh: () => Promise<void>;
  error: (message: string) => void;
};
export function Toggle({
  label,
  v,
  on,
}: {
  label: string;
  v: boolean;
  on: (b: boolean) => void;
}) {
  return (
    <button
      role="switch"
      aria-checked={v}
      aria-label={label}
      onClick={() => on(!v)}
    />
  );
}
export function Row({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="row">
      <span>{label}</span>
      {children}
    </div>
  );
}
export function Range({
  label,
  v,
  on,
  min = 0,
  max = 100,
  unit = "%",
}: {
  label: string;
  v: number;
  on: (v: number) => void;
  min?: number;
  max?: number;
  unit?: string;
}) {
  return (
    <label className="range">
      <Row label={label}>
        <output>
          {v} {unit}
        </output>
      </Row>
      <input
        type="range"
        min={min}
        max={max}
        value={v}
        style={{
          background:
            "linear-gradient(to right,var(--accent) " +
            (100 * (v - min)) / (max - min) +
            "%,var(--line) 0)",
        }}
        onChange={(e) => on(+e.target.value)}
      />
    </label>
  );
}
export function Color({
  label,
  v,
  on,
}: {
  label: string;
  v: string;
  on: (v: string) => void;
}) {
  const [str, edit] = useState(v);
  useEffect(() => edit(v), [v]);
  return (
    <Row label={label}>
      <div className="color">
        <input
          type="color"
          aria-label={label}
          value={v}
          onChange={(e) => on(e.target.value)}
        />
        <input
          aria-label={label + " HEX"}
          value={str}
          maxLength={7}
          onBlur={() => edit(v)}
          onChange={(e) => {
            const x = e.target.value;
            edit(x);
            if (/^#[0-9a-f]{6}$/i.test(x)) on(x);
          }}
        />
      </div>
    </Row>
  );
}
export function Reset({
  on,
  label = "Сбросить раздел",
}: {
  on: () => void;
  label?: string;
}) {
  return (
    <button
      className="reset"
      onClick={() => {
        if (confirm(label + "? Это действие нельзя отменить.")) on();
      }}
    >
      <RotateCcw />
      {label}
    </button>
  );
}
type Keys<T, V> = { [K in keyof T]: T[K] extends V ? K : never }[keyof T];
export function controls<T extends object>(
  obj: T,
  update: (p: Partial<T>) => void,
) {
  function bind<K extends keyof T>(k: K) {
    return {
      v: obj[k],
      on: (v: T[K]) => update({ [k]: v } as unknown as Partial<T>),
    };
  }
  return {
    range: (
      k: Keys<T, number>,
      label: string,
      min = 0,
      max = 100,
      unit = "%",
    ) => (
      <Range
        key={String(k)}
        label={label}
        min={min}
        max={max}
        unit={unit}
        {...(bind(k) as unknown as { v: number; on: (v: number) => void })}
      />
    ),
    toggle: (k: Keys<T, boolean>, label: string) => (
      <Row label={label}>
        <Toggle
          label={label}
          {...(bind(k) as unknown as { v: boolean; on: (v: boolean) => void })}
        />
      </Row>
    ),
    color: (k: Keys<T, string>, label: string) => (
      <Color
        label={label}
        {...(bind(k) as unknown as { v: string; on: (v: string) => void })}
      />
    ),
  };
}
