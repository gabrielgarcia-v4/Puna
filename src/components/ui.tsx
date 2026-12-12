import type { ComponentProps, ReactNode } from "react";

export function Arrow({ className = "size-[1em]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}

/** Pedra de nascente, o símbolo da Puna. A cor vem do `text-*`. */
export function Pedra({ className = "", ...rest }: ComponentProps<"span">) {
  return <span aria-hidden="true" {...rest} className={`pedra ${className}`} />;
}

/** Rótulo pequeno em mono, caixa alta. */
export function Rotulo({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`font-mono text-[11px] tracking-[0.22em] uppercase ${className}`}>{children}</span>;
}

export const ext = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {});
