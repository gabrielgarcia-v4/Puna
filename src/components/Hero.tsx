import { useRef } from "react";
import { gsap, SplitText, useGSAP, MOTION_OK } from "@/lib/gsap";
import { faixa } from "@/content/site";
import { Pedra } from "@/components/ui";

/** Abertura em blocos: a pedra, a frase, as informações e PUNA ocupando a largura toda. */
export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      gsap.matchMedia().add(MOTION_OK, () => {
        const linha = SplitText.create(q("[data-maquina]"), { type: "words,chars" });

        // Entrada em cortes secos: blocos aparecem um a um, a máquina digita, PUNA sobe.
        gsap
          .timeline({ delay: 0.15 })
          .from(q("[data-bloco]"), { autoAlpha: 0, duration: 0.01, stagger: 0.11, ease: "none" })
          .fromTo(q("[data-pedra]"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "steps(9)" }, 0.15)
          .from(linha.chars, { autoAlpha: 0, duration: 0.01, stagger: 0.05, ease: "none" }, 0.5)
          .from(q("[data-letra]"), { yPercent: 105, duration: 0.7, stagger: 0.06, ease: "power4.out" }, 0.6);

        // A água sobe pelos sulcos da pedra.
        gsap.fromTo(q("[data-pedra]"), { backgroundPosition: "0% 0%" }, { backgroundPosition: "0% 100%", duration: 4, ease: "steps(40)", repeat: -1 });
      });
    },
    { scope: ref },
  );

  return (
    <section id="topo" ref={ref} className="flex h-svh min-h-[620px] flex-col bg-branco pt-14 text-preto">
      <div className="grid min-h-0 flex-1 grid-rows-[1fr_auto] md:grid-cols-12 md:grid-rows-1">
        <div data-bloco className="grid min-h-0 place-items-center overflow-hidden py-5 md:col-span-5 md:border-r-2 md:border-preto">
          <Pedra data-pedra="" className="pedra-viva h-[min(38svh,420px)] md:h-[min(50svh,560px)]" />
        </div>

        <div className="flex min-h-0 flex-col md:col-span-7">
          <div data-bloco className="flex flex-1 items-end bg-preto p-[clamp(16px,2.4vw,36px)] text-branco">
            <p data-maquina className="expandido text-[clamp(30px,6.1vw,118px)] leading-[0.92] uppercase">
              Da nascente
              <br />
              pra rua.
            </p>
          </div>
          <div className="grid grid-cols-2 border-t-2 border-preto font-mono text-[13px] leading-relaxed md:grid-cols-3">
            <ul data-bloco className="p-[clamp(14px,1.6vw,24px)] max-md:hidden">
              {faixa.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <p data-bloco className="p-[clamp(14px,1.6vw,24px)] md:border-l-2 md:border-preto">
              Estúdio criativo
              <br />
              Porto Alegre, RS
            </p>
            <a data-bloco href="#servicos" className="flex items-end justify-between bg-azul p-[clamp(14px,1.6vw,24px)] text-branco">
              Desce
              <span aria-hidden="true" className="expandido text-[clamp(28px,3.4vw,56px)] leading-none">
                ↓
              </span>
            </a>
          </div>
        </div>
      </div>

      <h1 className="flex shrink-0 justify-center overflow-hidden border-t-2 border-preto pt-[1.6vw] leading-[0.76]" aria-label="Puna Studios">
        {"PUNA".split("").map((l, i) => (
          <span key={i} data-letra aria-hidden="true" className="expandido inline-block text-[25.8vw]">
            {l}
          </span>
        ))}
      </h1>
    </section>
  );
}
