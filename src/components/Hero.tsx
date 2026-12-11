import { useRef } from "react";
import { gsap, SplitText, useGSAP, MOTION_OK } from "@/lib/gsap";
import { faixa } from "@/content/site";
import { Chama, Rotulo } from "@/components/ui";

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      gsap.matchMedia().add(MOTION_OK, () => {
        const linha = SplitText.create(q("[data-maquina]")[0], { type: "chars" });

        // Entrada: a chama sobe como fogo acendendo, a máquina de escrever digita, PUNA entra no corte.
        gsap
          .timeline({ delay: 0.25 })
          .from(q("[data-brilho]"), { autoAlpha: 0, scale: 0.6, duration: 1.8, ease: "power2.out" })
          .fromTo(
            q("[data-chama]"),
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "power3.inOut" },
            0,
          )
          .from(linha.chars, { autoAlpha: 0, duration: 0.01, stagger: 0.055, ease: "none" }, 0.7)
          .from(q("[data-letra]"), { yPercent: 105, duration: 1, stagger: 0.07, ease: "power4.out" }, 0.9)
          .from(q("[data-lado]"), { autoAlpha: 0, y: 12, duration: 0.8, stagger: 0.1, ease: "power3.out" }, 1.3);

        // Chama viva: tremula de leve, a luz pisca como fogo.
        gsap.to(q("[data-chama]"), {
          scaleY: "random(0.975, 1.03)",
          skewX: "random(-1.4, 1.4)",
          transformOrigin: "50% 100%",
          duration: 0.45,
          ease: "sine.inOut",
          repeat: -1,
          repeatRefresh: true,
        });
        gsap.to(q("[data-brilho]"), { opacity: "random(0.7, 1)", duration: 0.14, ease: "none", repeat: -1, repeatRefresh: true, delay: 2 });

        // Ao rolar, a chama sobe e cresce; PUNA afunda.
        gsap
          .timeline({ scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true } })
          .to(q("[data-chama-wrap]"), { yPercent: -14, scale: 1.12, ease: "none" }, 0)
          .to(q("[data-puna]"), { yPercent: 28, ease: "none" }, 0)
          .to(q("[data-brilho]"), { scale: 1.35, ease: "none" }, 0);
      });
    },
    { scope: ref },
  );

  return (
    <section id="topo" ref={ref} className="relative h-svh min-h-[600px] overflow-hidden bg-carvao">
      <div
        data-brilho
        aria-hidden="true"
        className="absolute top-[40%] left-1/2 size-[min(110vw,980px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(243_211_74/0.24),rgb(228_87_46/0.1)_38%,transparent_66%)]"
      />

      <p
        data-maquina
        className="absolute top-[17%] left-1/2 w-max max-w-[92vw] -translate-x-1/2 text-center font-mono text-[clamp(11px,1vw,14px)] tracking-[0.55em] text-papel/80 lowercase"
      >
        do fogo pra rua.
      </p>

      <div data-chama-wrap className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 [filter:drop-shadow(0_0_26px_rgb(243_211_74/0.45))]">
        <Chama data-chama="" className="h-[min(44vh,400px)] text-chama" />
      </div>

      <ul data-lado className="absolute top-1/2 left-[clamp(18px,3vw,44px)] hidden -translate-y-1/2 flex-col gap-2 text-papel/60 md:flex">
        {faixa.map((f) => (
          <li key={f}>
            <Rotulo>{f}</Rotulo>
          </li>
        ))}
      </ul>
      <div data-lado className="absolute top-1/2 right-[clamp(18px,3vw,44px)] hidden -translate-y-1/2 flex-col items-end gap-2 text-papel/60 md:flex">
        <Rotulo>Estúdio criativo</Rotulo>
        <Rotulo>Porto Alegre · RS</Rotulo>
        <Rotulo className="mt-4 text-chama">Role ↓</Rotulo>
      </div>

      <h1 data-puna className="absolute inset-x-0 bottom-0 flex justify-center overflow-hidden leading-[0.78]" aria-label="Puna Studios">
        {"PUNA".split("").map((l, i) => (
          <span key={i} data-letra aria-hidden="true" className="expandido inline-block text-[25.5vw] text-papel">
            {l}
          </span>
        ))}
      </h1>
    </section>
  );
}
