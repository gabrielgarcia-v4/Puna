import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { revealLines } from "@/lib/animations";
import { manifesto } from "@/content/site";
import { Pedra } from "@/components/ui";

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
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="bg-branco text-preto">
      <div className="px-[clamp(16px,2.4vw,36px)] pt-[clamp(72px,9vw,140px)] pb-[clamp(40px,5vw,80px)]">
        <h2 className="expandido text-[clamp(27px,8.3vw,160px)] leading-[0.88] uppercase">
          {manifesto.titulo.map((l) => (
            <span key={l} data-reveal className="block">
              {l}
            </span>
          ))}
        </h2>
        <p data-mao className="mt-4 -rotate-[3deg] font-mao text-[clamp(24px,5vw,92px)] leading-[1.2] text-azul sm:ml-[clamp(0px,18vw,320px)] sm:w-max">
          {manifesto.mao}
        </p>
      </div>

      <div className="grid border-t-2 border-preto md:grid-cols-12">
        <dl className="p-[clamp(16px,2.4vw,36px)] md:col-span-5">
          <dt className="expandido text-[clamp(56px,9vw,170px)] leading-[0.8]">{manifesto.verbete.palavra}</dt>
          <dd className="mt-6 font-mono text-[14px] text-azul">({manifesto.verbete.origem})</dd>
          {manifesto.verbete.sentidos.map((s, i) => (
            <dd key={s} className="mt-2 flex gap-3 font-mono text-[clamp(15px,1.25vw,19px)] leading-snug">
              <span>{i + 1}.</span>
              {s}
            </dd>
          ))}
        </dl>
        <div className="relative min-h-[220px] overflow-hidden border-preto bg-azul max-md:border-y-2 md:col-span-3 md:border-x-2">
          <Pedra className="absolute top-1/2 left-1/2 h-[135%] -translate-x-1/2 -translate-y-1/2 text-branco max-md:h-[190%]" />
        </div>
        <p className="p-[clamp(16px,2.4vw,36px)] font-mono text-[clamp(15px,1.25vw,19px)] leading-[1.6] md:col-span-4 md:self-end">{manifesto.texto}</p>
      </div>
    </section>
  );
}
