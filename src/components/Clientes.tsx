import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";
import { clientes } from "@/content/site";
import { Pedra } from "@/components/ui";

const BATIDA = 0.8; // segundos por cliente

/** Vitrine em flipbook: um cliente por batida, corte seco. Passar o mouse na lista trava num cliente. */
export default function Clientes() {
  const ref = useRef<HTMLElement>(null);
  const [ativo, setAtivo] = useState(0);
  const [travado, setTravado] = useState(false);
  const [visivel, setVisivel] = useState(false);

  useGSAP(
    () => {
      ScrollTrigger.create({ trigger: ref.current, start: "top 70%", end: "bottom 30%", onToggle: (self) => setVisivel(self.isActive) });
    },
    { scope: ref },
  );

  // Toca sozinho enquanto a seção está na tela (e o usuário aceita movimento).
  useEffect(() => {
    if (!visivel || travado || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const call = gsap.delayedCall(BATIDA, function tick() {
      setAtivo((i) => (i + 1) % clientes.length);
      call.restart(true);
    });
    return () => {
      call.kill();
    };
  }, [visivel, travado]);

  // Tranco seco a cada troca.
  useGSAP(
    () => {
      gsap.fromTo("[data-nome]", { x: -18 }, { x: 0, duration: 0.18, ease: "steps(3)" });
    },
    { scope: ref, dependencies: [ativo] },
  );

  const c = clientes[ativo];
  return (
    <section id="clientes" ref={ref} className="flex min-h-svh flex-col bg-branco pt-14 text-preto">
      <div className="grid flex-1 md:grid-cols-12" aria-live="polite">
        {/* Todas as fotos ficam montadas (corte instantâneo); só a do cliente ativo aparece. */}
        <div className="relative h-[46svh] overflow-hidden border-preto bg-azul max-md:border-b-2 md:col-span-4 md:h-auto md:border-r-2">
          {clientes.map((cl) =>
            "foto" in cl ? (
              <img key={cl.slug} src={cl.foto} alt="" className={`absolute inset-0 size-full object-cover object-[50%_30%] ${cl.slug === c.slug ? "" : "invisible"}`} />
            ) : null,
          )}
          {!("foto" in c) && <Pedra className="absolute top-1/2 left-1/2 h-[82%] -translate-x-1/2 -translate-y-1/2 text-branco" />}
        </div>

        <div className="flex flex-col justify-between gap-8 p-[clamp(16px,2.4vw,36px)] md:col-span-8">
          <p className="flex justify-between font-mono text-[14px]">
            <span>Clientes</span>
            <span className="tabular-nums">
              {String(ativo + 1).padStart(2, "0")} / {String(clientes.length).padStart(2, "0")}
            </span>
          </p>
          <div className="flex min-h-[8.5rem] flex-col justify-end md:min-h-[20vw]">
            <p data-nome className="expandido text-[clamp(34px,7vw,134px)] leading-[0.88] uppercase">
              {c.cliente}
            </p>
            <p className="mt-5 flex flex-wrap items-center gap-x-5 font-mono text-[clamp(14px,1.25vw,19px)]">
              {c.area}
              <span className="font-mao text-azul">case em breve</span>
            </p>
          </div>
        </div>
      </div>

      <ul className="grid grid-cols-3 gap-0.5 border-y-2 border-preto bg-preto lg:grid-cols-9" onMouseLeave={() => setTravado(false)}>
        {clientes.map((cl, i) => (
          <li key={cl.slug}>
            <button
              type="button"
              onMouseEnter={() => {
                setTravado(true);
                setAtivo(i);
              }}
              onFocus={() => {
                setTravado(true);
                setAtivo(i);
              }}
              onBlur={() => setTravado(false)}
              onClick={() => setAtivo(i)}
              data-cliente={cl.slug}
              className={`flex h-full min-h-14 w-full items-end p-2.5 text-left font-mono text-[12px] leading-tight font-medium ${
                i === ativo ? "bg-azul text-branco" : "bg-branco text-preto"
              }`}
            >
              {cl.cliente}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
