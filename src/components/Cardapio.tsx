import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { revealLines } from "@/lib/animations";
import { servicos } from "@/content/site";
import { Chama, Rotulo } from "@/components/ui";

const inclinacao = [-2.4, 1.6, -1.1, 2.2];

/** Serviços como comandas penduradas no trilho da cozinha. */
export default function Cardapio() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      const comandas = q("[data-comanda]");
      comandas.forEach((c, i) => gsap.set(c, { rotation: inclinacao[i % inclinacao.length], transformOrigin: "50% 0%" }));

      gsap.matchMedia().add(MOTION_OK, () => {
        revealLines(ref.current!);
        gsap.from(q("[data-trilho-metal]"), {
          scaleX: 0,
          transformOrigin: "left",
          duration: 1.2,
          ease: "power3.inOut",
          scrollTrigger: { trigger: q("[data-trilho-metal]")[0], start: "top 85%", once: true },
        });
        gsap.from(comandas, {
          yPercent: -40,
          autoAlpha: 0,
          rotation: (i) => inclinacao[i % inclinacao.length] * 4,
          duration: 1.1,
          stagger: 0.12,
          ease: "back.out(1.7)",
          scrollTrigger: { trigger: q("[data-trilho-metal]")[0], start: "top 80%", once: true },
        });
      });
    },
    { scope: ref },
  );

  return (
    <section id="cardapio" ref={ref} className="relative bg-carvao px-[clamp(18px,3vw,44px)] py-[clamp(96px,12vw,180px)]">
      <div className="flex items-end justify-between gap-6">
        <div>
          <Rotulo className="text-papel/60">Serviço da casa</Rotulo>
          <h2 data-reveal className="expandido mt-4 text-[clamp(44px,10vw,170px)] leading-[0.95] uppercase">
            Cardápio
          </h2>
        </div>
        <p className="mb-2 hidden -rotate-6 font-mao text-[clamp(20px,2vw,30px)] text-chama sm:block">pedido saindo!</p>
      </div>

      {/* Trilho de comandas */}
      <div className="relative mt-[clamp(48px,6vw,90px)]">
        <div
          data-trilho-metal
          aria-hidden="true"
          className="h-3.5 rounded-full bg-[linear-gradient(180deg,#d8d1c3,#8a8478_45%,#3c3832_55%,#7d776c)] shadow-[0_8px_18px_rgb(0_0_0/0.5)]"
        />
        <ul className="-mt-1.5 grid gap-x-[clamp(14px,2vw,28px)] gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {servicos.map((s, i) => (
            <li key={s.nome} data-comanda data-hover="comanda" className="relative pt-1">
              {/* presilha */}
              <span aria-hidden="true" className="absolute top-0 left-1/2 z-10 h-5 w-12 -translate-x-1/2 rounded-b-md bg-[#2b2823] shadow-[0_2px_4px_rgb(0_0_0/0.4)]" />
              <article className="comanda bg-papel-claro px-6 pt-9 pb-10 font-mono text-[13px] leading-relaxed text-carvao shadow-[0_24px_40px_rgb(0_0_0/0.45)]">
                <div className="flex justify-between text-[11px] tracking-[0.16em] uppercase">
                  <span>Puna Studios</span>
                  <span>Nº {String(i + 1).padStart(2, "0")}</span>
                </div>
                <p className="text-[11px] tracking-[0.16em] uppercase opacity-60">Mesa: sua marca</p>
                <hr className="my-4 border-t border-dashed border-carvao/40" />
                <p className="flex items-baseline gap-3">
                  <span className="opacity-60">1x</span>
                  <span className="expandido text-[clamp(20px,1.5vw,26px)] leading-none uppercase">{s.nome}</span>
                </p>
                <ul className="mt-4 space-y-1 pl-8">
                  {s.itens.map((it) => (
                    <li key={it}>· {it}</li>
                  ))}
                </ul>
                <hr className="my-4 border-t border-dashed border-carvao/40" />
                <p className="text-[12px] italic opacity-80">“{s.frase}”</p>
                <div className="mt-5 flex items-center justify-between text-[11px] tracking-[0.16em] uppercase opacity-60">
                  <span>Obs: capricha</span>
                  <Chama className="h-5 text-brasa opacity-100" />
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
