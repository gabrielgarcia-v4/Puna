import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";

/** Granulação de filme fixa sobre o site inteiro. Treme como película. */
export default function Grao() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.to(ref.current, {
        x: "random(-60, 60)",
        y: "random(-60, 60)",
        duration: 0.09,
        ease: "none",
        repeat: -1,
        repeatRefresh: true,
      });
    });
  });

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] overflow-hidden">
      <div ref={ref} className="grao absolute -inset-[80px] opacity-[0.075] mix-blend-overlay" />
    </div>
  );
}
