// Shared Aurora-theme building blocks so each tool file stays small and
// visually consistent. Pure presentational — no chrome.* access here.

import {
  useCallback,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { CopyIcon } from "./Icons";

export function Section({
  title,
  right,
  children,
}: {
  title: string;
  right?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.12em] text-mist-500">
          {title}
        </h3>
        {right}
      </div>
      {children}
    </div>
  );
}

type BtnVariant = "primary" | "ghost" | "danger";

export function Btn({
  variant = "ghost",
  className = "",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant }) {
  const styles: Record<BtnVariant, string> = {
    primary:
      "wdp-active-tool hover:brightness-110 disabled:opacity-40 disabled:hover:brightness-100",
    ghost:
      "bg-white/[0.05] text-mist-400 hover:bg-white/[0.08] hover:text-mist-300 disabled:opacity-40",
    danger:
      "bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 disabled:opacity-40",
  };
  return (
    <button
      className={`rounded-lg px-2.5 py-1.5 text-[11.5px] font-medium transition-colors ${styles[variant]} ${className}`}
      {...rest}
    />
  );
}

export function TextInput({
  className = "",
  ...rest
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1.5 text-[12px] text-mist-300 placeholder:text-mist-500/60 outline-none focus:border-white/[0.2] ${className}`}
      {...rest}
    />
  );
}

export function TextArea({
  className = "",
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`wdp-scroll w-full resize-y rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1.5 font-code text-[11px] text-mist-300 placeholder:text-mist-500/60 outline-none focus:border-white/[0.2] ${className}`}
      {...rest}
    />
  );
}

export function Select({
  className = "",
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`rounded-lg border border-white/[0.08] bg-ink-850 px-2 py-1.5 text-[12px] text-mist-300 outline-none focus:border-white/[0.2] ${className}`}
      {...rest}
    />
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-tool border border-dashed border-white/[0.08] px-4 py-8 text-center text-[11.5px] text-mist-500">
      {children}
    </div>
  );
}

export function Card({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`rounded-tool border border-white/[0.06] bg-white/[0.03] ${className}`}
    >
      {children}
    </div>
  );
}

export function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1">
      <span className="shrink-0 text-[11px] text-mist-500">{label}</span>
      <span className="break-all text-right font-code text-[11px] text-mist-300">
        {value}
      </span>
    </div>
  );
}

/** Copy-to-clipboard with a transient "copied" state. */
export function useCopy(): [string | null, (key: string, text?: string) => void] {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = useCallback((key: string, text?: string) => {
    navigator.clipboard?.writeText(text ?? key).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied((c) => (c === key ? null : c)), 1200);
  }, []);
  return [copied, copy];
}

export function CopyChip({ label, text }: { label?: string; text: string }) {
  const [copied, copy] = useCopy();
  return (
    <button
      onClick={() => copy(text)}
      title="Copy"
      className="inline-flex items-center gap-1.5 rounded-md bg-white/[0.05] px-2 py-1 font-code text-[10.5px] text-mist-400 hover:bg-white/[0.08] hover:text-mist-300"
    >
      <CopyIcon size={11} />
      {copied ? "copied!" : (label ?? text)}
    </button>
  );
}

export function Spinner() {
  return (
    <span
      aria-label="loading"
      className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-mist-500/40 border-t-transparent align-middle"
      style={{ borderTopColor: "transparent", borderColor: "var(--wdp-accent) transparent var(--wdp-accent) var(--wdp-accent)" }}
    />
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="text-[11.5px] leading-relaxed text-mist-500">{children}</p>;
}

export function Badge({
  tone = "default",
  children,
}: {
  tone?: "default" | "ok" | "warn" | "error" | "accent";
  children: ReactNode;
}) {
  const tones = {
    default: "bg-white/[0.06] text-mist-400",
    ok: "bg-emerald-500/15 text-emerald-300",
    warn: "bg-amber-500/15 text-amber-300",
    error: "bg-rose-500/15 text-rose-300",
    accent: "wdp-active-tool",
  } as const;
  return (
    <span
      className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
