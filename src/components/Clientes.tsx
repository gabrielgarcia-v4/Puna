import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";
import { clientes } from "@/content/site";
import { Chama, Rotulo } from "@/components/ui";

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

  // Pequeno "soco" a cada troca.
  useGSAP(
    () => {
      gsap.fromTo("[data-nome]", { scale: 0.94 }, { scale: 1, duration: 0.35, ease: "back.out(3)" });
      gsap.set("[data-selo]", { rotation: gsap.utils.random(-25, 25) });
    },
    { scope: ref, dependencies: [ativo] },
  );

  const c = clientes[ativo];
  return (
    <section id="clientes" ref={ref} data-claro className="relative flex min-h-svh flex-col bg-papel-claro px-[clamp(18px,3vw,44px)] pt-28 pb-10 text-cobalto">
      <div className="flex items-center justify-between">
        <Rotulo>Clientes da casa</Rotulo>
        <Rotulo className="tabular-nums">
          {String(ativo + 1).padStart(2, "0")} / {String(clientes.length).padStart(2, "0")}
        </Rotulo>
      </div>

      <div className="relative grid flex-1 place-items-center py-16 text-center" aria-live="polite">
        <div data-selo aria-hidden="true" className="absolute -translate-y-[8%]">
          {/* Todas as fotos ficam montadas (corte instantâneo); só a do cliente ativo aparece. */}
          {clientes.map((cl) =>
            "foto" in cl ? (
              <img
                key={cl.slug}
                src={cl.foto}
                alt=""
                className={`h-[min(50vh,440px)] w-auto rounded-[4px] shadow-[0_30px_60px_rgb(18_16_13/0.35)] ${cl.slug === c.slug ? "block" : "hidden"}`}
              />
            ) : null,
          )}
          {!("foto" in c) && <Chama className="h-[min(52vh,460px)] text-chama/60" />}
        </div>
        <div className={`relative ${"foto" in c ? "mt-[min(34vh,300px)]" : ""}`}>
          <p data-nome className="expandido text-[clamp(30px,8.6vw,150px)] leading-[0.9] uppercase [text-shadow:0_0_1px_var(--color-papel-claro)]">
            {c.cliente}
          </p>
          <p className="mt-6"><span className="inline-block bg-papel-claro px-3 py-1 font-mono text-[13px] tracking-[0.3em] text-carvao uppercase">{c.area}</span></p>
          <p className="mt-2"><span className="inline-block -rotate-2 bg-papel-claro px-2 font-mao text-[15px] text-brasa">case em breve</span></p>
        </div>
      </div>

      <ul className="flex flex-wrap justify-center gap-2" onMouseLeave={() => setTravado(false)}>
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
              className={`rounded-full border border-cobalto px-4 py-2 font-mono text-[11px] tracking-[0.16em] uppercase transition-colors duration-200 ${
                i === ativo ? "bg-cobalto text-papel-claro" : "text-cobalto hover:bg-cobalto/10"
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
