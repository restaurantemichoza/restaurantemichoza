/**
 * Fondos animados de la entrada del logotipo, uno por estilo.
 * La animación del logo no cambia: lo que cambia es el escenario detrás
 * (nieve y pinos en Navidad, sol y mar en Verano, luna y murciélagos en Halloween…).
 *
 * Cada escena usa 4 capas (a, b, c, d) y partículas opcionales. Todo es CSS
 * con SVG embebido: no descarga imágenes y se ve al instante.
 */

type Particles = {
  glyphs: [string, string, string];
  motion: "fall" | "rise" | "drift" | "twinkle";
  colors?: [string, string?, string?];
  count?: number;
  scale?: number;
  opacity?: number;
  glow?: boolean;
};

export type Scene = {
  /** Fondo base de la escena */
  base: string;
  a?: string;
  b?: string;
  c?: string;
  d?: string;
  /** Intensidad del oscurecido detrás del logo (0 a 1) */
  vignette?: number;
  p?: Particles;
  /** CSS adicional; "&" se reemplaza por el selector de la escena */
  css?: string;
};

/* ---------- SVG embebido ---------- */
const svg = (inner: string, vb: string, extra = "") =>
  `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' viewBox='${vb}' ${extra}>${inner}</svg>`
    .replace(/"/g, "'")
    .replace(/#/g, "%23")
    .replace(/</g, "%3C")
    .replace(/>/g, "%3E")
    .replace(/\s+/g, " ")}")`;

const pines = (c: string) =>
  svg(
    `<g fill='${c}'><path d='M50 6 L82 58 H66 L96 104 H74 L104 150 H-4 L26 104 H4 L34 58 H18Z'/><path d='M168 38 L192 78 H181 L205 112 H190 L212 150 H124 L146 112 H131 L155 78 H144Z'/><path d='M258 0 L292 56 H276 L304 100 H284 L306 150 H210 L232 100 H212 L240 56 H224Z'/><rect x='46' y='140' width='8' height='10'/><rect x='164' y='140' width='8' height='10'/></g>`,
    "0 0 300 150",
    "preserveAspectRatio='none'",
  );
const mountains = (c: string) =>
  svg(`<path fill='${c}' d='M0 150 V96 L50 70 L95 88 L160 34 L215 74 L262 58 L318 98 L380 44 L440 82 L500 62 L560 88 L600 78 V150Z'/>`, "0 0 600 150", "preserveAspectRatio='none'");
const hills = (c: string) =>
  svg(`<path fill='${c}' d='M0 150 V92 C80 52 170 52 250 86 S420 122 500 82 S570 62 600 72 V150Z'/>`, "0 0 600 150", "preserveAspectRatio='none'");
const waves = (c: string) => svg(`<path fill='${c}' d='M0 20 Q25 4 50 20 T100 20 T150 20 T200 20 V40 H0Z'/>`, "0 0 200 40", "preserveAspectRatio='none'");
const city = (c: string) =>
  svg(
    `<path fill='${c}' d='M0 150 V92 H26 V62 H52 V100 H78 V40 H108 V82 H128 V22 H150 V70 H176 V96 H200 V52 H230 V76 H250 V30 H276 V86 H300 V64 H330 V100 H350 V46 H376 V80 H400 V150Z'/>`,
    "0 0 400 150",
    "preserveAspectRatio='none'",
  );
const graves = (c: string) =>
  svg(
    `<g fill='${c}'><path d='M0 120 V82 C90 58 190 72 290 62 S370 70 400 66 V120Z'/><rect x='54' y='48' width='28' height='44' rx='14'/><rect x='116' y='58' width='22' height='34' rx='11'/><path d='M226 26 h7 v15 h13 v7 h-13 v32 h-7 v-32 h-13 v-7 h13z'/><rect x='318' y='44' width='30' height='42' rx='15'/><path d='M180 70 V40 M174 44 L186 36' stroke='${c}' stroke-width='3'/></g>`,
    "0 0 400 120",
    "preserveAspectRatio='none'",
  );
const palm = (c: string) =>
  svg(
    `<g fill='${c}'><path d='M92 300 C90 236 100 176 116 116 L126 119 C112 180 104 240 106 300Z'/><g transform='translate(121 116)'><path d='M0 0 C-30 -32 -82 -32 -114 2 C-82 -14 -42 -12 0 0Z'/><path d='M0 0 C-18 -52 -60 -74 -98 -62 C-62 -52 -30 -30 0 0Z'/><path d='M0 0 C10 -52 42 -82 78 -82 C46 -62 20 -36 0 0Z'/><path d='M0 0 C36 -26 82 -26 108 6 C76 -8 40 -8 0 0Z'/><path d='M0 0 C32 12 62 42 70 78 C50 48 26 22 0 0Z'/><path d='M0 0 C-30 16 -56 46 -62 82 C-46 52 -26 26 0 0Z'/></g></g>`,
    "0 0 220 300",
  );
const arch = (c: string) => svg(`<path fill='${c}' fill-rule='evenodd' d='M0 0 H1000 V600 H0Z M270 600 V320 A230 230 0 0 1 730 320 V600Z'/>`, "0 0 1000 600", "preserveAspectRatio='xMidYMax slice'");
const wire = svg(`<path d='M0 18 Q80 58 160 40 Q240 22 320 18' fill='none' stroke='%23051108' stroke-width='2.5'/>`, "0 0 320 70", "preserveAspectRatio='none'");
const bulbs = (cs: string[]) =>
  [
    [40, 30],
    [120, 46],
    [200, 37],
    [280, 22],
  ]
    .map(([x, y], i) => `radial-gradient(circle at ${x}px ${y + 6}px, ${cs[i]} 0 6px, ${cs[i]}66 7px, transparent 15px) 0 0/320px 70px repeat-x`)
    .join(",");
const doodles = svg(
  `<g fill='none' stroke='%23f1efe6' stroke-width='3' stroke-linecap='round' opacity='.3'><path d='M40 60 c20 -30 50 -30 60 0 s-30 40 -50 20 s10 -40 40 -30'/><path d='M520 50 l10 22 24 3 -18 16 5 24 -21 -12 -21 12 5 -24 -18 -16 24 -3z'/><path d='M60 330 q30 -20 60 0 t60 0 t60 0'/><path d='M500 320 l40 -40 m-40 0 l40 40'/><circle cx='560' cy='200' r='18'/></g>`,
  "0 0 600 400",
  "preserveAspectRatio='none'",
);
const beans = svg(
  `<g fill='%23c8915f' opacity='.5'><ellipse cx='20' cy='20' rx='9' ry='13' transform='rotate(30 20 20)'/><ellipse cx='60' cy='52' rx='9' ry='13' transform='rotate(-25 60 52)'/></g><g stroke='%231c110b' stroke-width='2' fill='none'><path d='M15 12 q6 8 10 16' /><path d='M64 44 q-6 8 -8 16'/></g>`,
  "0 0 80 80",
);
const noise = svg(
  `<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/>`,
  "0 0 200 200",
);

const goldFrame = (c: string) => `inset:4.5vmin;border:1px solid ${c}88;outline:1px solid ${c}44;outline-offset:9px;animation:sc-frame 1.4s var(--ease-out-expo) both`;

export const SCENES: Record<string, Scene> = {
  /* ================= GENERALES ================= */
  clasico: {
    base: "radial-gradient(60% 50% at 50% 45%, #e7a43c33, transparent 70%), linear-gradient(180deg,#1d1109,#120a06 55%,#0a0503)",
    a: "background:repeating-linear-gradient(90deg,#ffffff06 0 2px,transparent 2px 13vmin),repeating-linear-gradient(97deg,#ffffff04 0 1px,transparent 1px 11px)",
    b: "inset:auto 0 0 0;height:50%;background:radial-gradient(60% 90% at 50% 100%,#c4511f66,transparent 70%);animation:sc-pulse 1.8s ease-in-out infinite alternate",
    p: { glyphs: ["•", "•", "·"], motion: "rise", colors: ["#f3c56b", "#ff8a3d", "#ffd27a"], scale: 0.7, glow: true, count: 18 },
  },
  elegante: {
    base: "radial-gradient(70% 60% at 50% 50%, #1e1709, #050403 75%)",
    a: "inset:-10%;background:repeating-conic-gradient(from -90deg at 50% 110%,#d4af3738 0 .5deg,transparent .5deg 5deg);mask-image:radial-gradient(75% 95% at 50% 110%,#000 30%,transparent 80%);animation:sc-pulse 3s ease-in-out infinite alternate",
    b: goldFrame("#d4af37"),
    p: { glyphs: ["✦", "·", "✧"], motion: "twinkle", colors: ["#e6c766", "#fff1c1"], scale: 0.8, glow: true },
  },
  gourmet: {
    base: "radial-gradient(80% 70% at 50% 40%, #4f1020, #1e050c 70%, #0d0205)",
    a: "inset:-5% -20% 0;background:conic-gradient(from 162deg at 50% -6%,transparent 0deg,#ffe9c230 12deg,#ffe9c250 18deg,#ffe9c230 24deg,transparent 36deg);filter:blur(8px);animation:sc-pulse 2.6s ease-in-out infinite alternate",
    b: "background:radial-gradient(circle at 14% 72%,#d4af3730 0 5vmin,transparent 5.3vmin),radial-gradient(circle at 86% 28%,#d4af3724 0 8vmin,transparent 8.3vmin),radial-gradient(circle at 76% 82%,#ffffff14 0 4vmin,transparent 4.3vmin),radial-gradient(circle at 24% 22%,#d4af371c 0 6vmin,transparent 6.3vmin);filter:blur(3px);animation:sc-float 7s ease-in-out infinite alternate",
    c: goldFrame("#d4af37"),
    p: { glyphs: ["✦", "·", "✧"], motion: "twinkle", colors: ["#e6c766"], scale: 0.7, glow: true, count: 14 },
  },
  mediterraneo: {
    base: "linear-gradient(180deg,#0c4374,#072a4d 60%,#041a30)",
    a: "background:radial-gradient(circle at 50% 50%,transparent 0 17px,#ffffff16 18px 19px,transparent 20px),conic-gradient(from 45deg at 50% 50%,#ffffff0c 0 25%,transparent 0 50%,#ffffff0c 0 75%,transparent 0);background-size:56px 56px;mask-image:linear-gradient(#000 10%,transparent 75%)",
    b: "background:radial-gradient(circle at 82% 16%,#fff7d6 0 3.5vmin,#ffe9a066 4.5vmin,transparent 20vmin)",
    c: `inset:auto 0 0 0;height:24%;background:${waves("#2b7fc4aa")} 0 0/300px 55% repeat-x,${waves("#0e4f8a")} 0 100%/400px 75% repeat-x,linear-gradient(transparent 70%,#0e4f8a 70%);animation:sc-sea 16s linear infinite`,
    p: { glyphs: ["·", "·", "·"], motion: "twinkle", colors: ["#ffffff"], count: 10, glow: true },
  },
  marino: {
    base: "linear-gradient(180deg,#0b5470 0%,#05293a 45%,#02121b 100%)",
    a: "inset:-10% -25% 0 -25%;background:repeating-linear-gradient(100deg,transparent 0 6vw,#9fe7ff16 6vw 9vw,transparent 9vw 16vw);mask-image:linear-gradient(#000,transparent 80%);transform-origin:50% 0;animation:sc-sway 6s ease-in-out infinite alternate",
    b: `inset:0 0 auto 0;height:9%;background:${waves("#7fd3ee40")} 0 0/240px 100% repeat-x;transform:scaleY(-1);animation:sc-sea 14s linear infinite`,
    c: `inset:auto 0 0 0;height:18%;background:${hills("#01131c")} 0 100%/100% 100% no-repeat`,
    p: { glyphs: ["○", "◦", "°"], motion: "rise", colors: ["#b8ecff", "#e3f8ff"], scale: 1, opacity: 0.7 },
  },
  tropical: {
    base: "radial-gradient(60% 50% at 50% 40%, #1f5c33, #0b2a17 70%, #061a0e)",
    a: "background:radial-gradient(circle at 50% 36%,#ffb02050 0 10vmin,transparent 38vmin);animation:sc-pulse 2.4s ease-in-out infinite alternate",
    b: `inset:auto auto -3% -7%;width:46vmin;height:66vmin;background:${palm("#03140a")} left bottom/contain no-repeat;transform-origin:30% 100%;animation:sc-palm 4.5s ease-in-out infinite alternate`,
    c: `inset:auto -7% -3% auto;width:52vmin;height:74vmin;background:${palm("#041a0d")} left bottom/contain no-repeat;transform:scaleX(-1);transform-origin:70% 100%;animation:sc-palm 5.2s ease-in-out infinite alternate-reverse`,
    p: { glyphs: ["🍃", "🌺", "🍃"], motion: "fall", count: 12, scale: 1.1 },
  },
  moderno: {
    base: "linear-gradient(135deg,#17171a,#0b0b0d)",
    a: "background:linear-gradient(#ffffff09 1px,transparent 1px) 0 0/48px 48px,linear-gradient(90deg,#ffffff09 1px,transparent 1px) 0 0/48px 48px;mask-image:radial-gradient(70% 70% at 50% 50%,#000,transparent)",
    b: "inset:-20% auto -20% 80%;width:16vmin;background:linear-gradient(#ef4444,#b91c1c);transform:skewX(-18deg);box-shadow:0 0 60px #ef444466;animation:sc-slide-in .9s cubic-bezier(.7,0,.2,1) both",
    c: "inset:-20% auto -20% 91%;width:2.5vmin;background:#ef4444;transform:skewX(-18deg);opacity:.7;animation:sc-slide-in 1.1s cubic-bezier(.7,0,.2,1) .1s both",
    d: `inset:auto 0 0 0;height:22%;background:${city("#000000")} 0 100%/620px 100% repeat-x`,
  },
  campestre: {
    base: "linear-gradient(180deg,#2b2140 0%,#7a3b2e 36%,#d98b3a 60%,#3a3a1c 61%,#1c1d0e 100%)",
    a: "background:radial-gradient(circle at 50% 61%,#ffd27a 0 6vmin,#ff9f4366 7.5vmin,transparent 30vmin)",
    b: `inset:auto 0 0 0;height:42%;background:${hills("#2f2c15")} 0 0/100% 70% no-repeat`,
    c: `inset:auto 0 0 0;height:28%;background:${hills("#13140a")} 0 100%/140% 100% no-repeat`,
    vignette: 0.55,
    p: { glyphs: ["•", "•", "·"], motion: "twinkle", colors: ["#f3e27a", "#fff3a6"], glow: true, scale: 0.6, count: 20 },
  },
  nocturno: {
    base: "radial-gradient(120% 80% at 50% 0%, #1b2457, #070a1a 70%)",
    a: "background:radial-gradient(1.6px 1.6px at 20px 30px,#fff,transparent),radial-gradient(1px 1px at 90px 80px,#fff,transparent),radial-gradient(1.6px 1.6px at 160px 130px,#ffffffcc,transparent),radial-gradient(1px 1px at 230px 40px,#fff,transparent),radial-gradient(1.2px 1.2px at 260px 150px,#c7beff,transparent);background-size:280px 190px;animation:sc-pulse 2.2s ease-in-out infinite alternate",
    b: "inset:9% 12% auto auto;width:15vmin;height:15vmin;border-radius:50%;background:radial-gradient(circle at 36% 34%,#fffbe6,#e6dcb0 60%,#c9bd8a);box-shadow:0 0 60px #fff6c855,0 0 160px #c7beff44",
    c: `inset:auto 0 0 0;height:34%;background:${mountains("#10163d")} 0 100%/1100px 100% repeat-x`,
    d: `inset:auto 0 0 0;height:24%;background:${mountains("#05071a")} 280px 100%/900px 100% repeat-x`,
    p: { glyphs: ["✦", "·", "✧"], motion: "twinkle", colors: ["#c7beff", "#ffffff"], glow: true, scale: 0.75 },
  },
  deportivo: {
    base: "linear-gradient(180deg,#06120a 0%,#0b2a14 45%,#0b2a14)",
    a: "inset:46% -40% -20% -40%;background:linear-gradient(90deg,transparent calc(50% - 2px),#ffffffb0 calc(50% - 2px) calc(50% + 2px),transparent calc(50% + 2px)),radial-gradient(circle at 50% 30%,transparent 0 14vmin,#ffffffb0 14vmin calc(14vmin + 4px),transparent calc(14vmin + 5px)),repeating-linear-gradient(90deg,#166b31 0 6%,#125a29 6% 12%);transform:perspective(600px) rotateX(58deg);transform-origin:50% 0",
    b: "background:radial-gradient(ellipse 28% 50% at 6% 0%,#ffffff48,transparent 70%),radial-gradient(ellipse 28% 50% at 94% 0%,#ffffff48,transparent 70%);animation:sc-pulse 1.4s ease-in-out infinite alternate",
    c: "inset:30% 0 auto 0;height:16%;background:radial-gradient(circle at 7px 7px,#ffffff1c 2.5px,transparent 3.5px) 0 0/14px 14px;mask-image:linear-gradient(90deg,transparent,#000 15%,#000 85%,transparent)",
    vignette: 0.6,
    p: { glyphs: ["✦", "✦", "⚽"], motion: "twinkle", colors: ["#ffffff"], glow: true, scale: 0.8, count: 16 },
  },

  /* ================= TEMPORADAS ================= */
  navidad: {
    base: "radial-gradient(100% 70% at 50% 0%, #143a62, #0a1b30 55%, #06101e)",
    a: `inset:0 0 auto 0;height:70px;background:${bulbs(["#ff4d4d", "#ffd166", "#4ade80", "#60a5fa"])},${wire} 0 0/320px 70px repeat-x;animation:sc-blink 1.1s steps(2) infinite`,
    b: `inset:auto 0 0 0;height:32%;background:${pines("#0c3020")} 0 100%/auto 100% repeat-x`,
    c: "inset:auto -5% -3% -5%;height:8%;background:linear-gradient(#eef6ff,#c7dbf0);border-radius:50% 50% 0 0/40% 40% 0 0",
    d: "background:radial-gradient(40% 30% at 50% 22%,#ffffff12,transparent)",
    p: { glyphs: ["❄", "❅", "•"], motion: "fall", colors: ["#ffffff", "#dbeafe"], opacity: 0.9, count: 24 },
  },
  purisima: {
    base: "linear-gradient(180deg,#0a2a66 0%,#164f9e 55%,#3f86d1 100%)",
    a: "inset:-30%;background:repeating-conic-gradient(from 180deg at 50% 18%,#ffe08a2c 0 2.5deg,transparent 2.5deg 10deg);mask-image:radial-gradient(70% 70% at 50% 18%,#000 15%,transparent 70%);animation:sc-spin 60s linear infinite;transform-origin:50% 18%",
    b: "inset:auto -10% -6% -10%;height:30%;background:radial-gradient(closest-side,#ffffffd8,transparent) 0 100%/28% 90% repeat-x,radial-gradient(closest-side,#ffffffa8,transparent) 14% 0/30% 80% repeat-x;filter:blur(6px);opacity:.8;animation:sc-float 8s ease-in-out infinite alternate",
    vignette: 0.6,
    p: { glyphs: ["✦", "✧", "★"], motion: "twinkle", colors: ["#fff2b0", "#ffffff"], glow: true, scale: 0.8 },
  },
  anionuevo: {
    base: "radial-gradient(90% 70% at 50% 100%, #1c1440, #07051a 70%)",
    a: "inset:6% auto auto 6%;width:34vmin;height:34vmin;border-radius:50%;background:repeating-conic-gradient(#ffd166 0 2deg,transparent 2deg 15deg);mask-image:radial-gradient(circle,transparent 18%,#000 20%,#000 46%,transparent 50%);animation:sc-firework 2.4s ease-out infinite",
    b: "inset:10% 6% auto auto;width:28vmin;height:28vmin;border-radius:50%;background:repeating-conic-gradient(#ff5cab 0 2deg,transparent 2deg 14deg);mask-image:radial-gradient(circle,transparent 18%,#000 20%,#000 46%,transparent 50%);animation:sc-firework 2.4s ease-out .8s infinite",
    c: "inset:auto auto 26% 64%;width:24vmin;height:24vmin;border-radius:50%;background:repeating-conic-gradient(#22e1ff 0 2deg,transparent 2deg 16deg);mask-image:radial-gradient(circle,transparent 18%,#000 20%,#000 46%,transparent 50%);animation:sc-firework 2.4s ease-out 1.5s infinite",
    d: `inset:auto 0 0 0;height:20%;background:${city("#030210")} 0 100%/560px 100% repeat-x`,
    p: { glyphs: ["✦", "•", "▪"], motion: "fall", colors: ["#ffd166", "#ffe8a3", "#ff9ecb"], glow: true, scale: 0.8 },
  },
  sanvalentin: {
    base: "radial-gradient(80% 70% at 50% 45%, #7d1035, #3c0518 70%, #1e020b)",
    a: "background:radial-gradient(circle at 16% 26%,#ff6b9e30 0 7vmin,transparent 7.4vmin),radial-gradient(circle at 84% 70%,#ff6b9e26 0 9vmin,transparent 9.4vmin),radial-gradient(circle at 80% 18%,#ffffff12 0 4vmin,transparent 4.4vmin),radial-gradient(circle at 22% 80%,#ffb3cf1c 0 5vmin,transparent 5.4vmin);filter:blur(3px);animation:sc-float 6s ease-in-out infinite alternate",
    css: "& .sc-b::before{content:'♥';position:absolute;left:50%;top:47%;translate:-50% -52%;font-size:min(82vmin,640px);line-height:1;color:#ff4d8d1f;animation:sc-beat 1.5s ease-in-out infinite}",
    p: { glyphs: ["♥", "❤", "♡"], motion: "rise", colors: ["#ff6b9e", "#ff3d7f", "#ffc2d6"], scale: 1.15 },
  },
  semanasanta: {
    base: "linear-gradient(180deg,#2a1640 0%,#5e2a58 38%,#c97a48 74%,#efbd69 100%)",
    a: "inset:-10%;background:repeating-conic-gradient(from -90deg at 50% 108%,#fff3c630 0 2deg,transparent 2deg 8deg);mask-image:radial-gradient(80% 100% at 50% 108%,#000,transparent 80%);animation:sc-pulse 3s ease-in-out infinite alternate",
    b: `inset:auto 0 0 0;height:20%;background:${hills("#24102f")} 0 100%/100% 100% no-repeat`,
    vignette: 0.6,
    p: { glyphs: ["✧", "·", "✦"], motion: "twinkle", colors: ["#fff3c6"], glow: true, scale: 0.75, count: 14 },
  },
  madres: {
    base: "radial-gradient(80% 70% at 50% 45%, #5c2142, #2e0d20 75%)",
    a: "background:radial-gradient(circle at 18% 30%,#ffb3cf26 0 6vmin,transparent 6.4vmin),radial-gradient(circle at 82% 66%,#ffb3cf20 0 8vmin,transparent 8.4vmin);filter:blur(4px)",
    css: "& .sc-c::before,& .sc-c::after{position:absolute;line-height:1;animation:sc-spin 40s linear infinite}& .sc-c::before{content:'❀';left:-10vmin;top:-14vmin;font-size:52vmin;color:#ff9cc226}& .sc-c::after{content:'✿';right:-12vmin;bottom:-18vmin;font-size:60vmin;color:#ff9cc21f;animation-direction:reverse}",
    p: { glyphs: ["🌸", "✿", "❀"], motion: "fall", colors: ["#ffb3cf", "#ffd6e5"], scale: 1.05 },
  },
  padre: {
    base: "#0f1a2b",
    a: "background:repeating-linear-gradient(0deg,#1e3a5f66 0 22px,transparent 22px 44px,#8a4b2455 44px 50px,transparent 50px 88px),repeating-linear-gradient(90deg,#1e3a5f66 0 22px,transparent 22px 44px,#8a4b2455 44px 50px,transparent 50px 88px);mask-image:radial-gradient(80% 80% at 50% 45%,transparent 15%,#000 80%)",
    b: "inset:auto 0 0 0;height:45%;background:radial-gradient(55% 90% at 50% 100%,#ff7a1a55,transparent 70%);animation:sc-pulse 1.2s ease-in-out infinite alternate",
    p: { glyphs: ["•", "•", "·"], motion: "rise", colors: ["#ffb347", "#ff7a1a"], glow: true, scale: 0.7 },
  },
  verano: {
    base: "linear-gradient(180deg,#055584 0%,#137fb8 48%,#3ba9d8 58%,#f0c97f 59%,#ddb063 100%)",
    a: "inset:-34vmin -34vmin auto auto;width:84vmin;height:84vmin;border-radius:50%;background:radial-gradient(circle,#fff6c4 0 8vmin,#ffd166aa 9vmin,transparent 12vmin),repeating-conic-gradient(#ffe48a55 0 6deg,transparent 6deg 18deg);mask-image:radial-gradient(circle,#000 30%,transparent 68%);animation:sc-spin 30s linear infinite",
    b: `inset:52% 0 auto 0;height:9%;background:${waves("#0f6a9e")} 0 0/240px 100% repeat-x,${waves("#ffffff55")} 40px 30%/240px 70% repeat-x;animation:sc-sea 12s linear infinite`,
    c: `inset:auto auto -2% -8%;width:44vmin;height:62vmin;background:${palm("#0b2a1a")} left bottom/contain no-repeat;transform-origin:30% 100%;animation:sc-palm 4.5s ease-in-out infinite alternate`,
    d: `inset:auto -8% -2% auto;width:50vmin;height:72vmin;background:${palm("#0d3220")} left bottom/contain no-repeat;transform:scaleX(-1);transform-origin:70% 100%;animation:sc-palm 5s ease-in-out infinite alternate-reverse`,
    vignette: 0.6,
    p: { glyphs: ["✦", "·", "✦"], motion: "twinkle", colors: ["#ffffff"], glow: true, scale: 0.6, count: 12 },
  },
  estudiante: {
    base: "radial-gradient(80% 70% at 50% 40%, #12305e, #0a1c3a 75%)",
    a: "background:linear-gradient(#7fb2ff22 1px,transparent 1px) 0 0/26px 26px,linear-gradient(90deg,#7fb2ff22 1px,transparent 1px) 0 0/26px 26px",
    b: "inset:0 auto 0 9%;width:2px;background:#ff5a5a99;box-shadow:6px 0 0 #ff5a5a44",
    c: "inset:0;background:radial-gradient(circle at 4.5% 20%,#0a1c3a 0 1.1vmin,transparent 1.2vmin),radial-gradient(circle at 4.5% 50%,#0a1c3a 0 1.1vmin,transparent 1.2vmin),radial-gradient(circle at 4.5% 80%,#0a1c3a 0 1.1vmin,transparent 1.2vmin)",
    p: { glyphs: ["✏️", "📚", "🎓"], motion: "rise", count: 12, scale: 1.2 },
  },
  patrio: {
    base: "linear-gradient(180deg,#0057b8 0 31%,#eef4fb 31% 33%,#0c1c3c 33% 67%,#eef4fb 67% 69%,#0057b8 69%)",
    a: "background:linear-gradient(100deg,transparent 30%,#ffffff26 45%,transparent 60%) 0 0/250% 100%;animation:sc-sheen 3.2s ease-in-out infinite",
    b: "inset:auto;left:50%;top:47%;width:min(70vmin,560px);height:min(60vmin,480px);translate:-50% -54%;clip-path:polygon(50% 0,100% 100%,0 100%);background:linear-gradient(#e6c76638,#e6c76610);animation:sc-pulse 2s ease-in-out infinite alternate",
    vignette: 0.35,
    p: { glyphs: ["★", "✦", "▪"], motion: "fall", colors: ["#ffffff", "#9cc7ff"], scale: 0.9 },
  },
  halloween: {
    base: "radial-gradient(90% 70% at 50% 30%, #3b1559, #170627 65%, #0a0312)",
    a: "inset:8% auto auto 12%;width:22vmin;height:22vmin;border-radius:50%;background:radial-gradient(circle at 40% 40%,#ffd08a,#ff8c1a 60%,#c25a00);box-shadow:0 0 80px #ff8c1a88,0 0 220px #ff8c1a44",
    b: "inset:auto -30% 8% -30%;height:32%;background:radial-gradient(closest-side,#d9c9f526,transparent) 0 0/40% 100% repeat-x;filter:blur(10px);animation:sc-fog 10s linear infinite",
    c: `inset:auto 0 0 0;height:24%;background:${graves("#06010c")} 0 100%/720px 100% repeat-x`,
    p: { glyphs: ["🦇", "🦇", "🦇"], motion: "drift", count: 10, scale: 1.4 },
  },
  fiestero: {
    base: "#0d0520",
    a: "inset:0 -30% -40% -30%;background:conic-gradient(from 150deg at 35% 0%,transparent 0 8deg,#ff3d9a5a 12deg,transparent 18deg 30deg,#22e1ff48 34deg,transparent 40deg 52deg,#ffd16640 56deg,transparent 62deg);transform-origin:35% 0;animation:sc-beam 2.6s ease-in-out infinite alternate",
    b: "inset:0 -30% -40% -30%;background:conic-gradient(from 160deg at 65% 0%,transparent 0 8deg,#39ff8846 12deg,transparent 18deg 30deg,#ff3d9a48 34deg,transparent 40deg);transform-origin:65% 0;animation:sc-beam 3.1s ease-in-out infinite alternate-reverse",
    c: "inset:-7vmin auto auto 50%;width:15vmin;height:15vmin;translate:-50% 0;border-radius:50%;background:conic-gradient(#fff 0 8%,#9a9a9a 0 16%,#eee 0 24%,#777 0 32%,#fff 0 40%,#999 0 48%,#ddd 0 56%,#666 0 64%,#fff 0 72%,#aaa 0 80%,#eee 0 88%,#888 0);box-shadow:0 0 40px #ffffff88;animation:sc-spin 3s linear infinite",
    d: "inset:70% -40% -20% -40%;background:conic-gradient(#ff3d9a40 0 25%,#22e1ff40 0 50%,#39ff8840 0 75%,#ffd16640 0) 0 0/90px 90px;transform:perspective(500px) rotateX(62deg);transform-origin:50% 0;animation:sc-blink .7s steps(2) infinite",
    p: { glyphs: ["▬", "■", "●"], motion: "fall", colors: ["#ff3d9a", "#22e1ff", "#ffd166"], scale: 0.7 },
  },

  /* ================= NUEVAS PALETAS ================= */
  pizarra: {
    base: "radial-gradient(120% 90% at 30% 20%, #2c3d33, #17221c 60%, #0f1712)",
    a: `background:${noise};opacity:.13`,
    b: `background:${doodles} center/100% 100% no-repeat`,
    c: "inset:0;border:2.4vmin solid #6b4425;box-shadow:inset 0 0 0 3px #0006,inset 0 0 90px #000a",
    p: { glyphs: ["·", "·", "✦"], motion: "drift", colors: ["#f1efe6"], opacity: 0.5, count: 14, scale: 0.8 },
  },
  cafe: {
    base: "radial-gradient(80% 70% at 50% 45%, #3d2519, #1c110b 70%, #0f0905)",
    a: `background:${beans} 0 0/80px 80px;opacity:.12;mask-image:radial-gradient(70% 70% at 50% 50%,transparent 20%,#000 80%)`,
    css: "& .sc-b::before,& .sc-b::after{content:'';position:absolute;bottom:-12%;left:44%;width:9vmin;height:70vh;border-radius:50%;background:linear-gradient(transparent,#ffffff30,transparent);filter:blur(16px);animation:sc-steam 3.6s ease-in-out infinite}& .sc-b::after{left:55%;animation-delay:1.4s}",
    p: { glyphs: ["·", "·", "·"], motion: "rise", colors: ["#e2b484"], opacity: 0.5, count: 10, glow: true },
  },
  suizo: {
    base: "#0a0a0a",
    a: "background:linear-gradient(90deg,#ffffff16 1px,transparent 1px) 0 0/12.5% 100%,linear-gradient(#ffffff16 1px,transparent 1px) 0 0/100% 12.5%",
    b: "inset:auto;left:62.5%;top:12.5%;width:25%;height:25%;background:#e10600;animation:sc-slide-in .8s cubic-bezier(.7,0,.2,1) both",
    css: "& .sc-c::before{content:'1992';position:absolute;left:3%;bottom:-3vmin;font:700 30vmin/1 var(--font-grotesk),sans-serif;letter-spacing:-.06em;color:transparent;-webkit-text-stroke:1px #ffffff38}",
    vignette: 0.6,
  },
  retro: {
    base: "#1c1424",
    a: "inset:-60%;background:repeating-conic-gradient(from 0deg at 50% 50%,#e6394630 0 7.5deg,#fff3e00e 7.5deg 15deg);animation:sc-spin 40s linear infinite",
    b: "inset:74% -45% -10% -45%;background:repeating-conic-gradient(#fff3e0 0 25%,#1c1424 0 50%) 0 0/9vmin 9vmin;transform:perspective(420px) rotateX(58deg);transform-origin:50% 0;opacity:.8",
    c: "inset:auto;left:50%;top:47%;width:min(94vw,700px);height:min(50vw,320px);translate:-50% -50%;border-radius:999px;border:4px solid #ff4d5a;box-shadow:0 0 22px #ff4d5a99,inset 0 0 22px #ff4d5a66;outline:6px dotted #ffd166;outline-offset:7px;animation:sc-blink .5s steps(2) infinite",
    p: { glyphs: ["★", "✦", "★"], motion: "twinkle", colors: ["#fff3e0", "#ffd166"], glow: true, scale: 0.9, count: 14 },
  },
  terracota: {
    base: "linear-gradient(180deg,#5a2a17 0%,#8a3f22 50%,#b9532b 100%)",
    a: "background:radial-gradient(circle at 50% 30%,#ffd9a8 0 6vmin,#ffb07a55 8vmin,transparent 34vmin);animation:sc-pulse 2.5s ease-in-out infinite alternate",
    b: `background:${arch("#2e140b")} center bottom/cover no-repeat`,
    vignette: 0.45,
    p: { glyphs: ["·", "•", "·"], motion: "drift", colors: ["#ffd9a8"], glow: true, opacity: 0.6, count: 12, scale: 0.7 },
  },
  esmeralda: {
    base: "radial-gradient(80% 70% at 50% 45%, #10402f, #061713 70%, #030b09)",
    a: "background:repeating-linear-gradient(45deg,#d4af3718 0 1px,transparent 1px 34px),repeating-linear-gradient(-45deg,#d4af3718 0 1px,transparent 1px 34px);mask-image:radial-gradient(70% 70% at 50% 50%,transparent 25%,#000 75%)",
    b: goldFrame("#d4af37"),
    p: { glyphs: ["✦", "◆", "✧"], motion: "twinkle", colors: ["#e6c766", "#fff1c1"], glow: true, scale: 0.7 },
  },
  fresco: {
    base: "radial-gradient(80% 70% at 50% 40%, #1f4f28, #0b170d 75%)",
    a: "inset:-10%;background:repeating-conic-gradient(from 100deg at 0% 0%,#e6ff9c1c 0 3deg,transparent 3deg 9deg);mask-image:radial-gradient(100% 100% at 0 0,#000,transparent 70%)",
    css: "& .sc-b::before{content:'';position:absolute;right:-13vmin;bottom:-13vmin;width:48vmin;height:48vmin;border-radius:50%;background:repeating-conic-gradient(#ffd84d 0 21deg,#fff3b0 21deg 24deg);box-shadow:0 0 0 2.6vmin #f2c230,0 0 0 3.6vmin #fff6c6;opacity:.9;animation:sc-spin 30s linear infinite}",
    p: { glyphs: ["🍃", "🌿", "🍃"], motion: "fall", count: 12, scale: 1.1 },
  },
  atardecer: {
    base: "linear-gradient(180deg,#2a0f3d 0%,#6d2aa8 30%,#d9437a 56%,#ff8c42 72%,#ffb35a 80%)",
    a: "inset:auto;left:50%;bottom:19%;width:60vmin;height:30vmin;translate:-50% 0;border-radius:60vmin 60vmin 0 0;background:linear-gradient(#ffe066,#ff6b35);mask-image:repeating-linear-gradient(180deg,#000 0 2.6vmin,transparent 2.6vmin 3.4vmin);animation:sc-sunup 2.4s var(--ease-out-expo) both",
    b: `inset:auto 0 0 0;height:30%;background:${mountains("#3a1450")} 0 100%/900px 100% repeat-x`,
    c: `inset:auto 0 0 0;height:20%;background:${mountains("#170819")} 300px 100%/700px 100% repeat-x`,
    vignette: 0.55,
    p: { glyphs: ["✦", "·", "✧"], motion: "twinkle", colors: ["#ffe9d6"], glow: true, scale: 0.6, count: 12 },
  },
};

/** CSS de todas las escenas. Se activa con <html data-theme="id">. */
export function buildSceneCss(): string {
  const out: string[] = [];
  for (const [id, sc] of Object.entries(SCENES)) {
    const s = `html[data-theme="${id}"] #intro`;
    out.push(`${s} > .intro-scene{display:block;background:${sc.base}}`);
    (["a", "b", "c", "d"] as const).forEach((k) => sc[k] && out.push(`${s} .sc-${k}{${sc[k]}}`));
    if (sc.vignette !== undefined) out.push(`${s} .sc-v{opacity:${sc.vignette}}`);
    const p = sc.p;
    if (p) {
      const pos = { fall: "top:-8%", rise: "top:104%", drift: "left:-8%;top:var(--y)", twinkle: "top:var(--y)" }[p.motion];
      const dur = { fall: "var(--t)", rise: "var(--t)", drift: "calc(var(--t)*1.5)", twinkle: "calc(var(--t)*.38)" }[p.motion];
      const [c1, c2 = c1, c3 = c1] = p.colors ?? ["#ffffff"];
      out.push(
        `${s} .sc-p{display:block;${pos};color:${c1};--o:${p.opacity ?? 0.95};font-size:calc(var(--s)*${p.scale ?? 1});animation:sc-${p.motion} ${dur} linear var(--d) infinite${p.glow ? ";text-shadow:0 0 10px currentColor" : ""}}`,
        `${s} .sc-p:nth-child(3n){color:${c2}}`,
        `${s} .sc-p:nth-child(3n+1){color:${c3}}`,
        `${s} .sc-p::before{content:"${p.glyphs[0]}"}`,
        `${s} .sc-p:nth-child(3n)::before{content:"${p.glyphs[1]}"}`,
        `${s} .sc-p:nth-child(3n+1)::before{content:"${p.glyphs[2]}"}`,
      );
      if (p.count) out.push(`${s} .sc-p:nth-child(n+${6 + p.count}){display:none}`);
    }
    if (sc.css) out.push(sc.css.replace(/&/g, s));
  }
  return out.join("\n");
}
