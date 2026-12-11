import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { revealLines } from "@/lib/animations";
import { contato } from "@/content/site";
import { Arrow, Chama, Rotulo, ext } from "@/components/ui";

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
        gsap.from(q("[data-rodape-chama]"), {
          clipPath: "inset(100% 0% 0% 0%)",
          duration: 1.4,
          ease: "power3.inOut",
          scrollTrigger: { trigger: q("[data-rodape-chama]")[0], start: "top bottom", once: true },
        });
      });
    },
    { scope: ref },
  );

  return (
    <footer id="contato" ref={ref} className="relative overflow-hidden bg-carvao px-[clamp(18px,3vw,44px)] pt-[clamp(96px,12vw,180px)] pb-8">
      <div
        aria-hidden="true"
        className="absolute -bottom-[30%] left-1/2 size-[min(120vw,1100px)] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgb(228_87_46/0.22),rgb(243_211_74/0.06)_40%,transparent_66%)]"
      />

      <div className="relative">
        <Rotulo className="text-papel/60">Contato</Rotulo>
        <h2 className="expandido mt-6 text-[clamp(38px,9.4vw,164px)] leading-[0.86] uppercase">
          <span data-reveal className="block">
            Bora cozinhar
          </span>
          <span data-reveal className="block">
            sua marca?
          </span>
        </h2>
        <p data-mao className="mt-3 -rotate-[5deg] sm:ml-[clamp(0px,30vw,560px)] sm:w-max font-mao text-[clamp(26px,4vw,64px)] text-chama">
          junto, com fogo.
        </p>

        <div className="mt-[clamp(48px,6vw,90px)] flex flex-col gap-12 lg:flex-row lg:items-end lg:justify-between">
          <a
            href={contato.whatsapp}
            {...ext(contato.whatsapp)}
            data-hover="pill"
            className="inline-flex w-max items-center gap-5 rounded-full bg-chama py-2 pr-2 pl-8 text-carvao"
          >
            <span className="expandido text-[clamp(15px,1.2vw,18px)] uppercase">Chamar no WhatsApp</span>
            <span data-hover-arrow className="grid size-[clamp(48px,4vw,60px)] place-items-center rounded-full bg-carvao text-chama">
              <Arrow className="size-[42%]" />
            </span>
          </a>

          <ul className="grid gap-5 sm:grid-cols-3 sm:gap-10">
            {links.map((l) => (
              <li key={l.label}>
                <a href={l.href} {...ext(l.href)} data-hover="underline" className="group block">
                  <Rotulo className="text-papel/50">{l.label}</Rotulo>
                  <span className="relative mt-1 block font-mono text-[14px]">
                    {l.detalhe}
                    <span data-underline className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-chama" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="relative mt-[clamp(80px,10vw,150px)] flex items-end justify-between gap-6 border-t border-papel/15 pt-6">
        <Rotulo className="text-papel/50">© {new Date().getFullYear()} Puna Studios · Porto Alegre, RS</Rotulo>
        <div data-rodape-chama className="[filter:drop-shadow(0_0_14px_rgb(243_211_74/0.4))]">
          <Chama className="h-14 text-chama" />
        </div>
        <Rotulo className="hidden text-papel/50 sm:block">Feito no fogo</Rotulo>
      </div>
    </footer>
  );
}
