import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { sequencia } from "@/content/site";
import { Pedra } from "@/components/ui";

/**
 * Corte seco, quadro a quadro, conforme rola: frase datilografada sobre "filmagem",
 * depois tela off-white com uma palavra escrita à mão em azul. A primeira frase entra sobre azul chapado.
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
          if (frase) tl.fromTo(frase, { letterSpacing: "0.16em" }, { letterSpacing: "0em", duration: 1 }, ini);
          if (palavra) tl.fromTo(palavra, { scale: 1.12, rotate: -3 }, { scale: 1, rotate: 0, duration: 1 }, ini);
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} aria-label="Da nascente à rua" className="seq-palco relative h-svh overflow-hidden bg-preto">
      {sequencia.map((item, i) =>
        item.tipo === "frase" ? (
          <div
            key={i}
            data-quadro
            className={`seq-quadro absolute inset-x-0 top-14 bottom-12 grid place-items-center overflow-hidden ${"video" in item ? "bg-preto" : "bg-azul"}`}
          >
            {"video" in item ? (
              // Tira de quadros: o do meio é o vídeo, os outros repetem a cena em preto e branco. No celular, só o vídeo.
              <div className="absolute inset-y-0 left-1/2 flex w-full -translate-x-1/2 md:w-max">
                {[0, 1, 2, 3, 4].map((k) =>
                  k === 2 ? (
                    <video
                      key={k}
                      className="h-full w-full object-cover md:aspect-[9/16] md:w-auto"
                      style={{ objectPosition: item.foco }}
                      src={`/midia/${item.video}.mp4`}
                      poster={`/midia/${item.video}.webp`}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      aria-hidden="true"
                    />
                  ) : (
                    <img key={k} src={`/midia/${item.video}.webp`} alt="" className="hidden aspect-[9/16] h-full object-cover contrast-125 grayscale md:block" />
                  ),
                )}
              </div>
            ) : (
              <Pedra className="absolute h-[170%] text-preto" />
            )}
            <p
              data-frase
              className={`relative mx-4 bg-branco px-[0.7em] py-[0.45em] text-center font-mono text-[clamp(20px,3.6vw,60px)] leading-tight font-medium text-preto lowercase ${"video" in item ? "top-[20vh]" : ""}`}
            >
              {item.texto}
            </p>
          </div>
        ) : (
          <div key={i} data-quadro className="seq-quadro absolute inset-x-0 top-14 bottom-12 grid place-items-center bg-branco">
            <p data-palavra className="font-mao text-[clamp(64px,17vw,290px)] leading-none text-azul uppercase">
              {item.texto}
            </p>
          </div>
        ),
      )}

      {/* Régua de câmera. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 flex h-12 items-stretch justify-between border-t-2 border-preto bg-branco font-mono text-[12px] font-medium text-preto uppercase tabular-nums"
      >
        <span className="flex items-center gap-2.5 px-[clamp(14px,1.8vw,28px)]">
          <span className="size-3 bg-azul" />
          Rec <span data-timecode>00:00:00:00</span>
        </span>
        <span className="flex items-center border-l-2 border-preto px-[clamp(14px,1.8vw,28px)]" data-contador>
          01 / {String(sequencia.length).padStart(2, "0")}
        </span>
      </div>
    </section>
  );
}
