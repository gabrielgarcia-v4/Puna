import { useEffect, useState } from "react";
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

/** Barra chapada, sempre igual: lê sobre qualquer seção. */
export default function Header() {
  const hora = useHoraPoa();
  const celula = "flex h-full items-center border-l-2 border-preto px-[clamp(14px,1.8vw,28px)] transition-colors duration-100 hover:bg-azul hover:text-branco";

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-14 items-stretch justify-between border-b-2 border-preto bg-branco text-preto">
      <a href="#topo" className="flex items-center gap-2.5 px-[clamp(14px,1.8vw,28px)]" aria-label="Puna Studios, início">
        <Pedra className="h-8" />
        <span className="expandido text-[15px] uppercase">Puna Studios</span>
      </a>
      <nav className="flex items-stretch font-mono text-[12px] font-medium tracking-[0.08em] uppercase">
        {nav.map((item) => (
          <a key={item.href} href={item.href} className={`${celula} ${item.href === "#contato" ? "" : "max-sm:hidden"}`}>
            {item.label}
          </a>
        ))}
        <span className="hidden items-center border-l-2 border-preto px-[clamp(14px,1.8vw,28px)] tabular-nums md:flex">POA {hora}</span>
      </nav>
    </header>
  );
}
