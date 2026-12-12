import { useEffect, useRef, useState } from "react";
import { useGSAP, ScrollTrigger } from "@/lib/gsap";
import { nav } from "@/content/site";
import { Pedra } from "@/components/ui";

function useHoraPoa() {
  const fmt = () =>
    new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" }).format(new Date());
  const [hora, setHora] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setHora(fmt()), 15_000);
    return () => clearInterval(id);
  }, []);
  return hora;
}

export default function Header() {
  const ref = useRef<HTMLElement>(null);
  const hora = useHoraPoa();

  // Sobre seções claras ([data-claro]) o header vira preto. Já nasce assim porque a abertura é clara.
  useGSAP(() => {
    document.querySelectorAll("[data-claro]").forEach((sec) => {
      ScrollTrigger.create({ trigger: sec, start: "top 36px", end: "bottom 36px", toggleClass: { targets: ref.current, className: "is-claro" }, refreshPriority: -1 });
    });
  });

  return (
    <header
      ref={ref}
      className="is-claro fixed inset-x-0 top-0 z-50 flex items-center justify-between px-[clamp(18px,3vw,44px)] py-5 text-offwhite transition-colors duration-300 [&.is-claro]:text-preto"
    >
      <a href="#topo" className="flex items-center gap-2.5" aria-label="Puna Studios, início">
        <Pedra className="h-7 [.is-claro_&]:text-azul" />
        <span className="expandido text-[15px] tracking-[0.02em] uppercase">Puna Studios</span>
      </a>

      <nav className="flex items-center gap-[clamp(14px,2.4vw,36px)] font-mono text-[11px] tracking-[0.2em] uppercase">
        {nav.map((item) => (
          <a key={item.href} href={item.href} className="hidden underline-offset-4 hover:underline sm:inline">
            {item.label}
          </a>
        ))}
        <a href="#contato" className="underline-offset-4 hover:underline sm:hidden">
          Contato
        </a>
        <span className="hidden items-center gap-2 opacity-60 md:flex">
          <span className="size-1.5 rounded-full bg-azul ring-1 ring-current" />
          POA {hora}
        </span>
      </nav>
    </header>
  );
}
