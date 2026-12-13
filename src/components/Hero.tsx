import { useRef } from "react";
import { gsap, SplitText, useGSAP, MOTION_OK } from "@/lib/gsap";
import { abertura, faixa } from "@/content/site";
import { Pedra, Rotulo } from "@/components/ui";

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      gsap.matchMedia().add(MOTION_OK, () => {
        const linha = SplitText.create(q("[data-maquina]")[0], { type: "chars" });

        // Entrada: a pedra se abre do centro para fora, a máquina digita, PUNA sobe.
        gsap
          .timeline({ delay: 0.25 })
          .fromTo(
            q("[data-pedra]"),
            { clipPath: "circle(0% at 50% 50%)" },
            { clipPath: "circle(75% at 50% 50%)", duration: 2, ease: "power2.inOut" },
            0,
          )
          .from(linha.chars, { autoAlpha: 0, duration: 0.01, stagger: 0.055, ease: "none" }, 0.9)
          .from(q("[data-letra]"), { yPercent: 105, duration: 1, stagger: 0.07, ease: "power4.out" }, 1.1)
          .from(q("[data-lado]"), { autoAlpha: 0, y: 12, duration: 0.8, stagger: 0.1, ease: "power3.out" }, 1.5);

        // A água sobe pelos sulcos, sem parar; a pedra fica firme.
        gsap.fromTo(q("[data-pedra]"), { backgroundPosition: "0% 0%" }, { backgroundPosition: "0% 100%", duration: 5, ease: "none", repeat: -1 });

        // Ao rolar, a pedra sobe e PUNA afunda.
        gsap
          .timeline({ scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true } })
          .to(q("[data-pedra-wrap]"), { yPercent: -14, scale: 1.12, ease: "none" }, 0)
          .to(q("[data-lado] > *"), { autoAlpha: 0, duration: 0.12, ease: "none" }, 0.04) // some antes de chegar no header
          .to(q("[data-puna]"), { yPercent: 28, ease: "none" }, 0);
      });
    },
    { scope: ref },
  );

  return (
    <section id="topo" ref={ref} data-claro className="relative h-svh min-h-[560px] overflow-hidden [--puna:min(25.5vw,58svh)] bg-offwhite text-preto">
      {/* Tudo acima do PUNA: a pedra ocupa o que sobra, sem encostar nas letras em telas largas e baixas. */}
      <div className="absolute inset-x-0 top-16 bottom-[calc(var(--puna)*0.8)] flex flex-col items-center justify-center gap-[clamp(18px,3svh,32px)]">
        <p data-maquina className="pl-[0.45em] text-center font-mono text-[clamp(11px,1vw,14px)] tracking-[0.45em] text-preto/80">
          {abertura}
        </p>

        <div data-pedra-wrap>
          <Pedra data-pedra="" className="pedra-viva h-[min(44svh,400px,calc(100svh-var(--puna)*0.8-170px))]" />
        </div>

        <ul data-lado className="absolute top-1/2 left-[clamp(18px,3vw,44px)] hidden -translate-y-1/2 flex-col gap-2 text-preto/65 md:flex">
          {faixa.map((f) => (
            <li key={f}>
              <Rotulo>{f}</Rotulo>
            </li>
          ))}
        </ul>
        <div data-lado className="absolute top-1/2 right-[clamp(18px,3vw,44px)] hidden -translate-y-1/2 flex-col items-end gap-2 text-preto/65 md:flex">
          <Rotulo>Estúdio criativo</Rotulo>
          <Rotulo>Porto Alegre · RS</Rotulo>
          <Rotulo className="mt-4 text-preto">Role ↓</Rotulo>
        </div>
      </div>

      <h1 data-puna className="absolute inset-x-0 bottom-0 flex justify-center overflow-hidden leading-[0.78]" aria-label="Puna Studios">
        {"PUNA".split("").map((l, i) => (
          <span key={i} data-letra aria-hidden="true" className="expandido inline-block text-[length:var(--puna)] text-preto">
            {l}
          </span>
        ))}
      </h1>
    </section>
  );
}
