import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { revealLines } from "@/lib/animations";
import { contato } from "@/content/site";
import { Arrow, Pedra, Rotulo, ext } from "@/components/ui";

const links = [
  { label: "WhatsApp", href: contato.whatsapp, detalhe: "(51) 99230-2215" },
  { label: "E-mail", href: contato.email, detalhe: "atendimento@punastudios.com" },
  { label: "Instagram", href: contato.instagram, detalhe: "@punastudios" },
];

export default function Footer() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      gsap.matchMedia().add(MOTION_OK, () => {
        revealLines(ref.current!);
        gsap.fromTo(
          q("[data-mao]"),
          { clipPath: "inset(-20% 100% -20% 0%)" },
          { clipPath: "inset(-20% 0% -20% 0%)", duration: 1.1, ease: "power2.inOut", scrollTrigger: { trigger: q("[data-mao]")[0], start: "top 90%", once: true } },
        );
        gsap.from(q("[data-rodape-pedra]"), {
          clipPath: "circle(0% at 50% 50%)",
          duration: 1.4,
          ease: "power3.inOut",
          scrollTrigger: { trigger: q("[data-rodape-pedra]")[0], start: "top bottom", once: true },
        });
      });
    },
    { scope: ref },
  );

  return (
    <footer id="contato" ref={ref} className="relative overflow-hidden bg-preto px-[clamp(18px,3vw,44px)] pt-[clamp(96px,12vw,180px)] pb-8">
      <div aria-hidden="true" className="clarao absolute -bottom-[45%] left-1/2 size-[min(140vw,1200px)] -translate-x-1/2 rounded-full" />

      <div className="relative">
        <Rotulo className="text-offwhite/60">Contato</Rotulo>
        <h2 className="expandido mt-6 text-[clamp(38px,9.4vw,164px)] leading-[0.86] uppercase">
          <span data-reveal className="block">
            Bora fazer
          </span>
          <span data-reveal className="block">
            brotar?
          </span>
        </h2>
        <p data-mao className="mt-3 -rotate-[5deg] sm:ml-[clamp(0px,30vw,560px)] sm:w-max font-mao text-[clamp(26px,4vw,64px)] text-offwhite">
          a tua marca.
        </p>

        <div className="mt-[clamp(48px,6vw,90px)] flex flex-col gap-12 lg:flex-row lg:items-end lg:justify-between">
          <a
            href={contato.whatsapp}
            {...ext(contato.whatsapp)}
            data-hover="pill"
            className="inline-flex w-max items-center gap-5 rounded-full bg-offwhite py-2 pr-2 pl-8 text-preto"
          >
            <span className="expandido text-[clamp(15px,1.2vw,18px)] uppercase">Chamar no WhatsApp</span>
            <span data-hover-arrow className="grid size-[clamp(48px,4vw,60px)] place-items-center rounded-full bg-azul text-offwhite">
              <Arrow className="size-[42%]" />
            </span>
          </a>

          <ul className="grid gap-5 sm:grid-cols-3 sm:gap-10">
            {links.map((l) => (
              <li key={l.label}>
                <a href={l.href} {...ext(l.href)} data-hover="underline" className="group block">
                  <Rotulo className="text-offwhite/50">{l.label}</Rotulo>
                  <span className="relative mt-1 block font-mono text-[14px]">
                    {l.detalhe}
                    <span data-underline className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-offwhite" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="relative mt-[clamp(80px,10vw,150px)] flex items-end justify-between gap-6 border-t border-offwhite/15 pt-6">
        <Rotulo className="text-offwhite/50">© {new Date().getFullYear()} Puna Studios · Porto Alegre, RS</Rotulo>
        <div data-rodape-pedra>
          <Pedra className="h-14 text-offwhite" />
        </div>
        <Rotulo className="hidden text-offwhite/50 sm:block">Puna = nascente</Rotulo>
      </div>
    </footer>
  );
}
