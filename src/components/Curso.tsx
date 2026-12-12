import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { revealLines } from "@/lib/animations";
import { servicos } from "@/content/site";

/** Serviços como o curso da água: o azul atravessa uma linha por vez conforme a página rola. */
export default function Curso() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      gsap.matchMedia().add(MOTION_OK, () => {
        revealLines(ref.current!);
        // A água entra pela esquerda, atravessa a linha e segue para a próxima. Na foz, ela fica.
        const linhas = q("[data-trecho]");
        linhas.forEach((el, i) => {
          const agua = el.querySelector("[data-agua]");
          const foz = i === linhas.length - 1;
          const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top 80%", end: foz ? "top 52%" : "top 28%", scrub: true } });
          tl.fromTo(agua, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1 });
          if (!foz) tl.to(agua, { clipPath: "inset(0% 0% 0% 100%)", duration: 1 });
        });
      });
    },
    { scope: ref },
  );

  return (
    <section id="servicos" ref={ref} className="bg-preto pt-14 text-branco">
      <h2 className="expandido px-[clamp(16px,2.4vw,36px)] pt-[clamp(56px,7vw,110px)] pb-[clamp(36px,4vw,64px)] text-[clamp(32px,9vw,172px)] leading-[0.88] uppercase">
        <span data-reveal className="block">
          Da nascente
        </span>
        <span data-reveal className="block">
          à foz
        </span>
      </h2>

      <ol>
        {servicos.map((s, i) => (
          <li key={s.nome} data-trecho className="relative overflow-hidden border-t-2 border-branco">
            <div data-agua aria-hidden="true" className="absolute inset-0 bg-azul" />
            <div className="relative grid gap-x-6 gap-y-5 px-[clamp(16px,2.4vw,36px)] py-[clamp(24px,2.6vw,44px)] md:grid-cols-12 md:items-end">
              <p className="font-mono text-[14px] leading-snug md:col-span-2 md:self-start">
                {String(i + 1).padStart(2, "0")}
                <br />
                {s.trecho}
              </p>
              <h3 className="expandido text-[clamp(28px,4.8vw,92px)] leading-[0.9] uppercase md:col-span-7">{s.nome}</h3>
              <div className="font-mono text-[14px] leading-relaxed md:col-span-3">
                <p className="font-medium">{s.frase}</p>
                <p>{s.itens.join(" / ")}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
