import { useRef } from "react";
import { gsap, SplitText, useGSAP, MOTION_OK } from "@/lib/gsap";
import { faixa } from "@/content/site";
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
          .from(q("[data-brilho]"), { autoAlpha: 0, scale: 0.6, duration: 1.8, ease: "power2.out" })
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
          .to(q("[data-brilho]"), { scale: 1.35, ease: "none" }, 0)
          .to(q("[data-puna]"), { yPercent: 28, ease: "none" }, 0);
      });
    },
    { scope: ref },
  );

  return (
    <section id="topo" ref={ref} className="relative h-svh min-h-[600px] overflow-hidden bg-preto">
      <div data-brilho aria-hidden="true" className="clarao absolute top-[42%] left-1/2 size-[min(130vw,1050px)] -translate-x-1/2 -translate-y-1/2 rounded-full" />

      <p
        data-maquina
        className="absolute top-[17%] left-1/2 w-max max-w-[92vw] -translate-x-1/2 text-center font-mono text-[clamp(11px,1vw,14px)] tracking-[0.55em] text-offwhite/80 lowercase"
      >
        da nascente pra rua.
      </p>

      <div data-pedra-wrap className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2">
        <Pedra data-pedra="" className="pedra-viva h-[min(44vh,400px)] text-offwhite" />
      </div>

      <ul data-lado className="absolute top-1/2 left-[clamp(18px,3vw,44px)] hidden -translate-y-1/2 flex-col gap-2 text-offwhite/60 md:flex">
        {faixa.map((f) => (
          <li key={f}>
            <Rotulo>{f}</Rotulo>
          </li>
        ))}
      </ul>
      <div data-lado className="absolute top-1/2 right-[clamp(18px,3vw,44px)] hidden -translate-y-1/2 flex-col items-end gap-2 text-offwhite/60 md:flex">
        <Rotulo>Estúdio criativo</Rotulo>
        <Rotulo>Porto Alegre · RS</Rotulo>
        <Rotulo className="mt-4 text-offwhite">Role ↓</Rotulo>
      </div>

      <h1 data-puna className="absolute inset-x-0 bottom-0 flex justify-center overflow-hidden leading-[0.78]" aria-label="Puna Studios">
        {"PUNA".split("").map((l, i) => (
          <span key={i} data-letra aria-hidden="true" className="expandido inline-block text-[25.5vw] text-offwhite">
            {l}
          </span>
        ))}
      </h1>
    </section>
  );
}
