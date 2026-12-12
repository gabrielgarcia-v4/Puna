import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { revealLines } from "@/lib/animations";
import { servicos } from "@/content/site";
import { Pedra, Rotulo } from "@/components/ui";

const CURSO = "M50 0C50 60 12 70 12 130S88 250 88 330 12 440 12 520 88 630 88 700 50 760 50 800";
const correnteza = [
  { x: -5, passo: 520, opacidade: 0.28 },
  { x: 0.5, passo: 760, opacidade: 0.45 },
  { x: 5, passo: 430, opacidade: 0.22 },
];

/** Serviços como o curso de um rio: a água desce da nascente à foz conforme a página rola. */
export default function Curso() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      gsap.matchMedia().add(MOTION_OK, () => {
        revealLines(ref.current!);
        const rio = q("[data-rio]")[0];
        gsap.fromTo(
          rio,
          { clipPath: "inset(0% -50% 100% -50%)" },
          { clipPath: "inset(0% -50% 0% -50%)", ease: "none", scrollTrigger: { trigger: rio, start: "top 62%", end: "bottom 62%", scrub: 0.4 } },
        );
        q("[data-corrente]").forEach((l) => {
          gsap.fromTo(l, { strokeDashoffset: Number(l.dataset.corrente) }, { strokeDashoffset: 0, duration: 5, ease: "none", repeat: -1 });
        });
        q("[data-trecho]").forEach((el) => {
          gsap.from(el.querySelectorAll("[data-sobe]"), {
            y: 34,
            autoAlpha: 0,
            duration: 0.9,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 66%", once: true },
          });
        });
      });
    },
    { scope: ref },
  );

  return (
    <section id="servicos" ref={ref} className="relative overflow-hidden bg-preto px-[clamp(18px,3vw,44px)] py-[clamp(96px,12vw,180px)]">
      <Rotulo className="text-offwhite/60">Serviços</Rotulo>
      <h2 className="expandido mt-4 text-[clamp(34px,9vw,156px)] leading-[0.95] uppercase">
        <span data-reveal className="block">
          Da nascente
        </span>
        <span data-reveal className="block">
          à foz
        </span>
      </h2>

      <div className="relative mt-[clamp(56px,7vw,110px)]">
        {/* O rio: à esquerda no celular, no meio no computador. */}
        <div data-rio aria-hidden="true" className="absolute inset-y-0 left-0 w-12 md:left-1/2 md:w-[clamp(120px,16vw,240px)] md:-translate-x-1/2">
          <svg viewBox="0 0 100 800" preserveAspectRatio="none" fill="none" className="size-full overflow-visible text-azul">
            <path
              d={CURSO}
              stroke="currentColor"
              vectorEffect="non-scaling-stroke"
              className="[stroke-width:12px] md:[stroke-width:40px]"
            />
            {/* Linhas finas de correnteza, descendo em ritmos diferentes. */}
            {correnteza.map((l) => (
              <path
                key={l.x}
                data-corrente={l.passo}
                d={CURSO}
                transform={`translate(${l.x} 0)`}
                stroke="var(--color-offwhite)"
                strokeOpacity={l.opacidade}
                strokeWidth="1"
                strokeLinecap="round"
                strokeDasharray={`${l.passo * 0.62} ${l.passo * 0.38}`}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
        </div>

        <ol className="relative">
          {servicos.map((s, i) => (
            <li
              key={s.nome}
              data-trecho
              className={`py-[clamp(36px,5vw,72px)] pl-[76px] md:w-[38%] md:pl-0 ${i % 2 ? "md:ml-auto" : ""}`}
            >
              <p data-sobe className="flex items-center gap-3">
                <Pedra className="h-5" />
                <Rotulo>
                  {String(i + 1).padStart(2, "0")} · {s.trecho}
                </Rotulo>
              </p>
              <h3 data-sobe className="expandido mt-4 text-[clamp(22px,3.2vw,58px)] leading-none uppercase">
                {s.nome}
              </h3>
              <p data-sobe className="mt-4 font-mono text-[clamp(14px,1.15vw,17px)] text-offwhite/80">
                {s.frase}
              </p>
              <ul data-sobe className="mt-5 flex flex-wrap gap-2">
                {s.itens.map((it) => (
                  <li key={it} className="rounded-full bg-azul px-3.5 py-1.5 font-mono text-[12px]">
                    {it}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
