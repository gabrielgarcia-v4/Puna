import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { revealLines } from "@/lib/animations";
import { manifesto } from "@/content/site";
import { Chama, Rotulo } from "@/components/ui";

export default function Manifesto() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      gsap.matchMedia().add(MOTION_OK, () => {
        revealLines(ref.current!);
        // A frase à mão é "escrita" da esquerda para a direita.
        gsap.fromTo(
          q("[data-mao]"),
          { clipPath: "inset(-20% 100% -20% 0%)" },
          { clipPath: "inset(-20% 0% -20% 0%)", duration: 1.3, ease: "power2.inOut", scrollTrigger: { trigger: q("[data-mao]")[0], start: "top 85%", once: true } },
        );
        gsap.to(q("[data-gira]"), { rotate: 8, yPercent: -20, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true } });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} data-claro className="relative overflow-hidden bg-papel px-[clamp(18px,3vw,44px)] py-[clamp(96px,14vw,200px)] text-carvao">
      <div className="flex items-center justify-between">
        <Rotulo>A casa</Rotulo>
        <Rotulo className="opacity-60">Puna Studios · desde POA</Rotulo>
      </div>

      <div className="relative mt-[clamp(40px,6vw,90px)]">
        <h2 className="expandido text-[clamp(30px,9.6vw,168px)] leading-[0.9] uppercase">
          {manifesto.titulo.map((l) => (
            <span key={l} data-reveal className="block">
              {l}
            </span>
          ))}
        </h2>
        <p
          data-mao
          className="relative mt-2 -rotate-[4deg] font-mao text-[clamp(28px,6.4vw,110px)] sm:ml-[clamp(0px,18vw,320px)] sm:w-max leading-[1.2] text-brasa"
        >
          {manifesto.mao}
        </p>
      </div>

      <div className="mt-[clamp(56px,7vw,110px)] grid gap-10 md:grid-cols-12">
        <div className="md:col-span-5 md:col-start-8">
          <p data-reveal className="font-mono text-[clamp(14px,1.15vw,17px)] leading-[1.75]">
            {manifesto.texto}
          </p>
        </div>
      </div>

      <div data-gira aria-hidden="true" className="absolute -right-[6vw] bottom-[8%] hidden md:block">
        <Chama className="h-[min(34vw,420px)] text-carvao/[0.07]" />
      </div>
    </section>
  );
}
