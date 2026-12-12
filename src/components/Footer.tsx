import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { revealLines } from "@/lib/animations";
import { contato } from "@/content/site";
import { Arrow, Pedra, ext } from "@/components/ui";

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
      });
    },
    { scope: ref },
  );

  return (
    <footer id="contato" ref={ref} className="bg-preto pt-14 text-branco">
      <div className="px-[clamp(16px,2.4vw,36px)] pt-[clamp(56px,7vw,110px)] pb-[clamp(40px,5vw,80px)]">
        <h2 className="expandido text-[clamp(36px,10.4vw,200px)] leading-[0.86] uppercase">
          <span data-reveal className="block">
            Bora fazer
          </span>
          <span data-reveal className="block">
            brotar?
          </span>
        </h2>
        <p data-mao className="mt-4 -rotate-[3deg] font-mao text-[clamp(26px,5vw,92px)] leading-[1.2] sm:ml-[clamp(0px,30vw,560px)] sm:w-max">
          a tua marca.
        </p>
      </div>

      <a
        href={contato.whatsapp}
        {...ext(contato.whatsapp)}
        data-hover="bloco"
        className="flex items-center justify-between gap-6 border-y-2 border-branco bg-azul px-[clamp(16px,2.4vw,36px)] py-[clamp(24px,3vw,52px)]"
      >
        <span className="expandido text-[clamp(22px,5vw,96px)] leading-[0.9] uppercase">Chamar no WhatsApp</span>
        <span data-hover-arrow className="shrink-0">
          <Arrow className="size-[clamp(36px,5.5vw,104px)]" />
        </span>
      </a>

      <ul className="grid md:grid-cols-3">
        {links.map((l, i) => (
          <li key={l.label} className={i ? "border-branco max-md:border-t-2 md:border-l-2" : ""}>
            <a
              href={l.href}
              {...ext(l.href)}
              className="block h-full p-[clamp(16px,2.4vw,36px)] font-mono text-[clamp(14px,1.15vw,17px)] transition-colors duration-100 hover:bg-branco hover:text-preto"
            >
              {l.label}
              <span className="mt-1 block font-medium">{l.detalhe}</span>
            </a>
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between gap-6 border-t-2 border-branco px-[clamp(16px,2.4vw,36px)] py-5 font-mono text-[13px]">
        <span>© {new Date().getFullYear()} Puna Studios, Porto Alegre</span>
        <Pedra className="h-12" />
        <span className="hidden sm:block">Puna = nascente</span>
      </div>
    </footer>
  );
}
