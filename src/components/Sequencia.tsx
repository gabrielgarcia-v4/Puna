import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { sequencia } from "@/content/site";
import { Pedra, Rotulo } from "@/components/ui";

/**
 * Corte seco, quadro a quadro, conforme rola: frase datilografada sobre "filmagem",
 * depois tela off-white com "Puna." escrito à mão em azul e a frase final no preto, com a pedra.
 */
export default function Sequencia() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      gsap.matchMedia().add(MOTION_OK, () => {
        const quadros = q("[data-quadro]");
        const tc = q("[data-timecode]")[0];
        const contador = q("[data-contador]")[0];
        const header = document.querySelector("header");
        gsap.set(quadros, { autoAlpha: 0 });
        gsap.set(quadros[0], { autoAlpha: 1 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ref.current,
            start: "top top",
            end: `+=${(quadros.length - 1) * 70}%`,
            pin: true,
            scrub: true,
            onUpdate: (self) => {
              const f = Math.floor(self.progress * 24 * 14);
              const s = Math.floor(f / 24);
              tc.textContent = `00:00:${String(s).padStart(2, "0")}:${String(f % 24).padStart(2, "0")}`;
              const n = Math.min(quadros.length, Math.floor(self.progress * (quadros.length - 0.001)) + 1);
              contador.textContent = `${String(n).padStart(2, "0")} / ${String(quadros.length).padStart(2, "0")}`;
              // Nas cartelas off-white o header e o monitor ficam escuros.
              const claro = sequencia[n - 1].tipo === "palavra";
              // No próximo tick, depois dos outros gatilhos: num salto rápido, vale a seção que ficou embaixo do header.
              gsap.delayedCall(0, () => {
                const sobreClaro = [...document.querySelectorAll("[data-claro]")].some((sec) => {
                  const r = sec.getBoundingClientRect();
                  return r.top <= 36 && r.bottom > 36;
                });
                header?.classList.toggle("is-claro", self.isActive ? claro : sobreClaro);
              });
              ref.current!.classList.toggle("is-claro", claro);
              // Só o vídeo do quadro na tela toca.
              quadros.forEach((qd, k) => {
                const v = qd.querySelector("video");
                if (!v) return;
                if (k === n - 1) v.play().catch(() => {});
                else v.pause();
              });
            },
          },
        });

        quadros.forEach((quadro, i) => {
          if (i > 0) {
            tl.set(quadro, { autoAlpha: 1 }, i - 0.5);
            tl.set(quadros[i - 1], { autoAlpha: 0 }, i - 0.5);
          }
          const ini = Math.max(0, i - 0.5);
          const frase = quadro.querySelector("[data-frase]");
          const palavra = quadro.querySelector("[data-palavra]");
          const luz = quadro.querySelector("[data-luz]");
          if (frase) tl.fromTo(frase, { letterSpacing: "0.42em" }, { letterSpacing: "0.2em", duration: 1 }, ini);
          if (luz) tl.fromTo(luz, { xPercent: -4, scale: 1.12 }, { xPercent: 4, scale: 1.04, duration: 1 }, ini);
          if (palavra) tl.fromTo(palavra, { scale: 1.12, rotate: -3 }, { scale: 1, rotate: 0, duration: 1 }, ini);
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} aria-label="Manifesto da Puna" className="seq-palco relative h-svh overflow-hidden bg-preto">
      {sequencia.map((item, i) =>
        item.tipo === "frase" ? (
          <div key={i} data-quadro className="seq-quadro absolute inset-0 grid place-items-center overflow-hidden">
            {"video" in item ? (
              <>
                {/* Fundo: a própria cena, desfocada e tingida de azul. */}
                <div data-luz className="luz absolute -inset-[6%]">
                  <img src={`/midia/${item.video}.webp`} alt="" className="size-full scale-110 object-cover opacity-45 mix-blend-luminosity blur-2xl" />
                </div>
                {/* A filmagem em formato reel (9:16). No celular ocupa a tela toda. */}
                <div className="absolute inset-0 overflow-hidden md:inset-auto md:top-1/2 md:left-1/2 md:aspect-[9/16] md:h-[78vh] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-[3px] md:shadow-[0_40px_90px_rgb(0_0_0/0.6)]">
                  <video
                    className="size-full object-cover"
                    style={{ objectPosition: item.foco }}
                    src={`/midia/${item.video}.mp4`}
                    poster={`/midia/${item.video}.webp`}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-hidden="true"
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,rgb(0_0_0/0.8)_66%,rgb(0_0_0/0.75)_76%,transparent_98%)]" />
                </div>
              </>
            ) : null}
            <div className="absolute inset-x-0 top-0 h-[8vh] bg-black" />
            <div className="absolute inset-x-0 bottom-0 h-[8vh] bg-black" />
            <p
              data-frase
              className={`relative flex flex-col items-center px-4 text-center font-mono font-medium text-[clamp(16px,1.9vw,28px)] leading-[1.5] tracking-[0.2em] text-offwhite [text-shadow:0_1px_3px_rgb(0_0_0/0.9),0_0_24px_rgb(0_0_0/0.7)] ${"video" in item ? "top-[18vh]" : ""}`}
            >
              {!("video" in item) && <Pedra className="mb-[5vh] h-[min(30vh,280px)]" />}
              {item.linhas.map((l) => (
                <span key={l} className="block whitespace-nowrap">
                  {l}{" "}
                </span>
              ))}
            </p>
          </div>
        ) : (
          <div key={i} data-quadro className="seq-quadro absolute inset-0 grid place-items-center bg-offwhite">
            <p data-palavra className="font-mao text-[clamp(52px,11vw,180px)] leading-none text-azul uppercase">
              {item.texto}
            </p>
          </div>
        ),
      )}

      {/* Monitor de câmera por cima de tudo. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[calc(8vh+14px)] flex justify-between px-[clamp(18px,3vw,44px)] text-offwhite [text-shadow:0_0_8px_rgb(0_0_0/0.6)] [.is-claro_&]:text-preto [.is-claro_&]:[text-shadow:none]">
        <span className="flex items-center gap-2">
          <span className="size-2 animate-pulse rounded-full bg-current" />
          <Rotulo>Rec</Rotulo>
          <Rotulo className="tabular-nums">
            <span data-timecode>00:00:00:00</span>
          </Rotulo>
        </span>
        <Rotulo className="hidden sm:inline">Cam A · 24 fps · POA</Rotulo>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[calc(8vh+14px)] flex justify-end px-[clamp(18px,3vw,44px)] text-offwhite [text-shadow:0_0_8px_rgb(0_0_0/0.6)] [.is-claro_&]:text-preto [.is-claro_&]:[text-shadow:none]">
        <Rotulo className="tabular-nums">
          <span data-contador>01 / {String(sequencia.length).padStart(2, "0")}</span>
        </Rotulo>
      </div>
    </section>
  );
}
