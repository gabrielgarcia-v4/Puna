import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

const MAX = 12; // gotas vivas ao mesmo tempo
const VIDA = 6; // segundos até a onda sumir

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

// Superfície de água escura: cada gota é um anel que se abre e some. Cores: preto, Classic Blue e creme no brilho.
const FRAG = `
precision highp float;
uniform vec2 res; uniform float t; uniform vec2 centro; uniform vec3 gotas[${MAX}];
void main(){
  vec2 p = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) / res.y;
  vec2 c = centro * vec2(res.x / res.y, 1.);
  vec2 inc = vec2(sin(p.y*7.+t*.5)+sin(p.x*5.-p.y*9.+t*.35), cos(p.x*6.-t*.4)+sin(p.x*8.+p.y*5.+t*.3)) * .035;
  for (int i = 0; i < ${MAX}; i++) {
    float idade = t - gotas[i].z;
    if (idade < 0. || idade > ${VIDA}.) continue;
    vec2 d = p - gotas[i].xy;
    float r = length(d) + 1e-4;
    float x = r - idade * .2;
    float onda = sin(x * 95.) * exp(-x*x*190.) * exp(-idade*.55) * smoothstep(0., .25, idade) * smoothstep(${VIDA}., ${VIDA - 1}., idade);
    inc += d / r * onda * .6;
  }
  vec3 n = normalize(vec3(-inc, 1.));
  float luz = max(dot(n, normalize(vec3(-.45, -.6, .66))) - .58, 0.);
  float perto = exp(-dot(p-c, p-c) * 3.2);
  vec3 azul = vec3(.059, .298, .506), creme = vec3(.929, .816, .714), preto = vec3(.039);
  vec3 cor = mix(preto, azul, clamp(perto*.62 + luz*2.1*(.35+perto), 0., 1.));
  cor += creme * pow(luz * 2.2, 5.) * .9;
  gl_FragColor = vec4(cor, 1.);
}`;

/**
 * Água da nascente em WebGL. Brota do `centro` (0 a 1, a partir do topo esquerdo) e responde ao ponteiro.
 * Só desenha quando está na tela; com movimento reduzido, mostra um quadro parado.
 */
export default function Agua({ centro, className = "" }: { centro: readonly [number, number]; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [cx, cy] = centro;

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "low-power" });
    if (!gl) return; // sem WebGL fica o preto da seção

    const prog = gl.createProgram()!;
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(tipo)!;
      gl.shaderSource(s, fonte);
      gl.compileShader(s);
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aP = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(aP);
    gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = u("res"), uT = u("t"), uCentro = u("centro"), uGotas = u("gotas");

    const gotas = new Float32Array(MAX * 3).fill(-99);
    let prox = 0;
    let t = 4;
    let ultimaNascente = -99;
    const pingar = (x: number, y: number, quando = t) => {
      gotas.set([x, y, quando], prox * 3);
      prox = (prox + 1) % MAX;
    };
    const prop = () => canvas.width / canvas.height;

    const medir = () => {
      // Meia resolução basta para água e poupa o celular.
      const k = Math.min(window.devicePixelRatio, 2) * 0.5;
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * Math.max(k, 0.75)));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * Math.max(k, 0.75)));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const desenhar = () => {
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uT, t);
      gl.uniform2f(uCentro, cx, cy);
      gl.uniform3fv(uGotas, gotas);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ro = new ResizeObserver(() => {
      medir();
      if (parado) {
        [0.8, 2, 3.2].forEach((i) => pingar(cx * prop(), cy, t - i));
      }
      desenhar();
    });
    ro.observe(canvas);
    if (parado) return () => ro.disconnect();

    let naTela = false;
    const io = new IntersectionObserver(([e]) => (naTela = e.isIntersecting));
    io.observe(canvas);

    const tick = (_: number, dt: number) => {
      // Na sequência fixada o quadro fica escondido por visibility: também não desenha.
      if (!naTela || getComputedStyle(canvas).visibility === "hidden") return;
      t += Math.min(dt, 50) / 1000;
      if (t - ultimaNascente > 1.5) {
        pingar(cx * prop(), cy);
        ultimaNascente = t;
      }
      desenhar();
    };
    gsap.ticker.add(tick);

    let px = 0, py = 0;
    const mover = (e: PointerEvent) => {
      if (!naTela || Math.hypot(e.clientX - px, e.clientY - py) < 110) return;
      px = e.clientX;
      py = e.clientY;
      const b = canvas.getBoundingClientRect();
      if (py < b.top || py > b.bottom) return;
      pingar(((px - b.left) / b.width) * prop(), (py - b.top) / b.height);
    };
    window.addEventListener("pointermove", mover, { passive: true });

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("pointermove", mover);
      ro.disconnect();
      io.disconnect();
    };
  }, [cx, cy]);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
