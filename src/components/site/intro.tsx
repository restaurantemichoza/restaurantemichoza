import { asset } from "@/lib/format";
import { IntroController } from "./intro-controller";

/**
 * Animación del logotipo al entrar al sitio.
 * Es CSS puro (se ve aunque JavaScript tarde en cargar) y se muestra una vez por sesión.
 */
export function Intro() {
  const embers = [
    { left: "38%", top: "62%", d: "0s", dx: "-30px" },
    { left: "45%", top: "66%", d: ".6s", dx: "25px" },
    { left: "55%", top: "64%", d: "1.1s", dx: "-15px" },
    { left: "62%", top: "60%", d: ".3s", dx: "35px" },
    { left: "50%", top: "70%", d: "1.6s", dx: "10px" },
  ];
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `try{if(sessionStorage.getItem('mc-intro'))document.documentElement.classList.add('intro-seen');else sessionStorage.setItem('mc-intro','1')}catch(e){}`,
        }}
      />
      <div id="intro" className="scope-dark" aria-hidden="true">
        {embers.map((e, i) => (
          <span key={i} className="ember" style={{ left: e.left, top: e.top, animationDelay: e.d, ["--dx" as string]: e.dx }} />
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
