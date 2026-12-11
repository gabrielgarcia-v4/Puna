import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";
import { faixa } from "@/content/site";
import { Chama } from "@/components/ui";

/** Faixa amarela de comanda/fita: corre para o lado e acelera com a rolagem. */
export default function Faixa() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const loop = gsap.to(ref.current!.querySelector("[data-trilho]"), { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
        ScrollTrigger.create({
          onUpdate: (self) => {
            const v = gsap.utils.clamp(-4, 4, self.getVelocity() / 400);
            gsap.to(loop, { timeScale: 1 + Math.abs(v), duration: 0.3, overwrite: true });
            gsap.to(loop, { timeScale: 1, duration: 1.2, delay: 0.3 });
          },
        });
      });
    },
    { scope: ref },
  );

  const itens = [...faixa, ...faixa, ...faixa];
  return (
    <div ref={ref} className="relative z-10 -my-4 overflow-hidden py-4" aria-hidden="true">
      <div className="-ml-[3vw] w-[106vw] -rotate-[1.2deg] overflow-hidden bg-chama py-3 text-carvao">
      <div data-trilho className="flex w-max">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center">
            {itens.map((f, i) => (
              <span key={i} className="flex items-center gap-6 pr-6 font-mono text-[13px] font-medium tracking-[0.25em] uppercase">
                {f}
                <Chama className="h-4 text-brasa" />
              </span>
            ))}
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}
