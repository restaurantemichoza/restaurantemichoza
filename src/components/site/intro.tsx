import { asset } from "@/lib/format";
import { IntroController } from "./intro-controller";
import { AUTO_INTRO, AUTO_LAYOUT } from "@/lib/themes";

/**
 * Animación del logotipo al entrar al sitio.
 * Es CSS puro (se ve aunque JavaScript tarde en cargar) y se muestra una vez por sesión.
 */
export type Look = { theme: string; intro: string; decor: boolean; layout?: string };

/** Script que se ejecuta antes de pintar: decide estilo, animación y si se muestra la intro. */
function lookScript(build: Look) {
  const cfg = {
    b: build,
    a: AUTO_INTRO,
    y: AUTO_LAYOUT,
    u: process.env.NEXT_PUBLIC_SUPABASE_URL,
    k: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  };
  return `(function(){var C=${JSON.stringify(cfg).replace(/</g, "\\u003c")},d=document.documentElement;
function res(i,t){return !i||i==='auto'?(C.a[t]||'clasico'):i}
function rl(y,t){return !y||y==='auto'?(C.y[t]||'clasico'):y}
function ap(l){d.setAttribute('data-theme',l.theme);d.setAttribute('data-layout',rl(l.layout,l.theme));d.setAttribute('data-intro',res(l.intro,l.theme));d.setAttribute('data-decor',l.decor===false?'0':'1')}
function rel(){d.classList.remove('intro-wait')}
try{var q=new URLSearchParams(location.search),pt=q.get('vista_estilo'),pi=q.get('vista_intro'),py=q.get('vista_estructura'),em=q.get('embed');
var pv=null;if(pt||pi||py){pv={theme:pt,intro:pi,layout:py};if(!em)sessionStorage.setItem('mc-preview',JSON.stringify(pv))}else{pv=JSON.parse(sessionStorage.getItem('mc-preview')||'null')}
var c=JSON.parse(localStorage.getItem('mc-look')||'null')||C.b;
function mix(base){return pv?{theme:pv.theme||base.theme,intro:pv.intro||(pv.theme?'auto':base.intro),layout:pv.layout||(pv.theme?'auto':base.layout),decor:base.decor}:base}
ap(mix(c));
if(pi){}else if(sessionStorage.getItem('mc-intro')){d.classList.add('intro-seen')}else{sessionStorage.setItem('mc-intro','1');
if(!pv&&C.u){d.classList.add('intro-wait');setTimeout(rel,900);
fetch(C.u+'/rest/v1/site_settings?id=eq.1&select=theme,intro_style,theme_decor,layout',{headers:{apikey:C.k}}).then(function(r){return r.json()}).then(function(r){if(r&&r[0]){var l={theme:r[0].theme,intro:r[0].intro_style,decor:r[0].theme_decor,layout:r[0].layout};ap(mix(l));localStorage.setItem('mc-look',JSON.stringify(l))}}).catch(function(){}).then(rel)}}
}catch(e){ap(C.b);rel()}})();`;
}

/**
 * Animación del logotipo al entrar al sitio.
 * Es CSS puro (se ve aunque JavaScript tarde en cargar) y se muestra una vez por sesión.
 * El estilo de la animación lo elige el administrador en Panel → Apariencia.
 */
export function Intro({ look }: { look: Look }) {
  // Partículas: posición, retraso, deriva y vector de explosión (para confeti e impacto)
  const embers = Array.from({ length: 18 }, (_, i) => {
    const ang = (i / 18) * Math.PI * 2 + (i % 3) * 0.35;
    const dist = 140 + ((i * 53) % 170);
    return {
      "--x": `${34 + ((i * 37) % 33)}%`,
      "--y": `${58 + ((i * 17) % 14)}%`,
      "--d": `${((i * 0.29) % 2.2).toFixed(2)}s`,
      "--dx": `${((i * 23) % 70) - 35}px`,
      "--bx": `${Math.round(Math.cos(ang) * dist * 1.6)}px`,
      "--by": `${Math.round(Math.sin(ang) * dist - 40)}px`,
      "--r": `${((i * 97) % 540) - 270}deg`,
    } as React.CSSProperties;
  });
  // Partículas del fondo temático (nieve, corazones, hojas…): posición, tamaño y ritmo
  const motes = Array.from({ length: 24 }, (_, i) => {
    const t = 5 + ((i * 37) % 50) / 10;
    return {
      "--x": `${(i * 41 + 7) % 100}%`,
      "--y": `${(i * 29 + 11) % 88}%`,
      "--t": `${t}s`,
      "--d": `${-((i * 53) % 100) / 100 * t}s`,
      "--s": `${0.75 + ((i * 7) % 9) / 10}rem`,
      "--w": `${((i * 13) % 60) - 30}px`,
    } as React.CSSProperties;
  });
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: lookScript(look) }} />
      <div id="intro" className="scope-dark" aria-hidden="true">
        <div className="intro-scene">
          <span className="sc sc-a" />
          <span className="sc sc-b" />
          <span className="sc sc-c" />
          <span className="sc sc-d" />
          <span className="sc sc-v" />
          {motes.map((m, i) => (
            <span key={i} className="sc-p" style={m} />
          ))}
        </div>
        <span className="intro-ring" />
        {embers.map((e, i) => (
          <span key={i} className="ember" style={e} />
        ))}
        <div>
          <div className="intro-logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="intro-choza" src={asset("/brand/choza.webp")} alt="" width={176} height={123} fetchPriority="high" />
            <div className="intro-word">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset("/brand/wordmark.webp")} alt="" width={507} height={183} fetchPriority="high" />
            </div>
          </div>
          <div className="intro-line" />
          <p className="intro-tag">Juigalpa · Chontales · Desde 1992</p>
        </div>
      </div>
      <IntroController />
    </>
  );
}
