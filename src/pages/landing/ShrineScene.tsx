import { useId, type PointerEvent } from "react";
import { useTranslation } from "react-i18next";
import doves from "../../assets/doves.svg";
import pilgrims from "../../assets/pilgrims.svg";
import shrine from "../../assets/shrine.svg";

function ShrineSky({ evening }: { evening: boolean }) {
  const id = useId();
  return (
    <svg viewBox="0 0 600 510" aria-hidden>
      <defs>
        <linearGradient id={`${id}-sky`} x2="0" y2="1">
          <stop stopColor={evening ? "#154867" : "#56cdd1"} />
          {evening && <stop offset=".35" stopColor="#448994" />}
          <stop offset={evening ? ".68" : ".57"} stopColor={evening ? "#f5ce92" : "#a6ebe6"} />
          <stop offset="1" stopColor="#fff1c8" />
        </linearGradient>
        <linearGradient id={`${id}-rim`} x2=".8" y2=".7">
          <stop stopColor={evening ? "#337878" : "#fff"} />
          <stop offset=".48" stopColor={evening ? "#11445a" : "#fffdf1"} />
          {!evening && <stop offset=".85" stopColor="#9ad7cb" />}
          <stop offset="1" stopColor={evening ? "#1b7075" : "#69b6af"} />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop stopColor="#fffdf3" />
          <stop offset="1" stopColor="#fff4ba" stopOpacity="0" />
        </radialGradient>
        <path id={`${id}-arch`} d="M300 35C238 88 96 94 96 261v130Q96 455 160 455H440Q504 455 504 391V261C504 94 362 88 300 35Z" />
        <clipPath id={`${id}-inside`}><use href={`#${id}-arch`} /></clipPath>
      </defs>
      <use href={`#${id}-arch`} stroke={`url(#${id}-rim)`} strokeWidth="24" fill={`url(#${id}-sky)`} />
      <g clipPath={`url(#${id}-inside)`}>
        <circle cx="213" cy="244" r={evening ? 171 : 191} fill={`url(#${id}-glow)`} />
        <circle cx="213" cy="244" r={evening ? 47 : 71} fill="#fff6cb" />
        {evening ? (
          <g fill="#fff5d4" opacity=".8">
            <circle cx="292" cy="63" r="1.4" /><circle cx="347" cy="97" r="1.3" />
            <circle cx="219" cy="115" r="1" /><circle cx="373" cy="120" r="1.4" />
          </g>
        ) : (
          <g fill="#fff" opacity=".64">
            <path d="M88 258q26-36 64-18 18-19 45 4 13-6 33 14Z" />
            <path d="M389 223q14-17 40-11 21-32 53-21 13-6 33-3v35Z" />
          </g>
        )}
      </g>
    </svg>
  );
}

function PilgrimFlag() {
  const { t } = useTranslation();
  const id = useId();
  return (
    <svg className="pilgrim-banner" viewBox="0 0 600 510" aria-hidden>
      <defs>
        <linearGradient id={id} x2="1" y2=".2">
          <stop stopColor="#10504e" />
          <stop offset=".46" stopColor="#11796e" />
          <stop offset="1" stopColor="#0b4145" />
        </linearGradient>
      </defs>
      <path d="M151 461 166 255" stroke="#112e3b" strokeWidth="3" />
      <circle cx="166" cy="253" r="3.5" fill="#d2ab66" />
      <g className="pilgrim-flag">
        <path d="M165 261C126 247 78 288 10 265Q32 301 6 331C70 351 122 310 161 325Z" fill={`url(#${id})`} />
        <path d="M163 267C124 253 79 294 19 274M14 326C76 343 118 303 161 319" stroke="#e0c58d" strokeWidth="1.6" fill="none" />
        <text
          x="92" y="307" textAnchor="middle" transform="rotate(-8 92 300)"
          textLength="124" lengthAdjust="spacingAndGlyphs"
          lang="fa" fill="#fff5ce" fontSize="26" fontWeight="700"
        >
          {t("landing.news.flagInscription")}
        </text>
      </g>
    </svg>
  );
}

function tiltScene(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const scene = event.currentTarget;
  const rect = scene.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  scene.style.setProperty("--yaw", `${x * 14}deg`);
  scene.style.setProperty("--pitch", `${-y * 12}deg`);
}

export function ShrineScene({ variant = "doves" }: { variant?: "doves" | "pilgrims" }) {
  const { t } = useTranslation();
  const caravan = variant === "pilgrims";
  return (
    <div
      className="shrine-scene"
      onPointerMove={tiltScene}
      onPointerLeave={({ currentTarget }) => {
        currentTarget.style.removeProperty("--yaw");
        currentTarget.style.removeProperty("--pitch");
      }}
    >
      <div className="shrine-model">
        <ShrineSky evening={caravan} />
        <img
          src={shrine}
          fetchPriority={caravan ? "low" : "high"}
          loading={caravan ? "lazy" : "eager"}
          alt={t(caravan ? "landing.news.caravanAlt" : "landing.heroImageAlt")}
          draggable={false}
          width="600"
          height="510"
        />
        <div className={caravan ? "shrine-pilgrims" : "shrine-flock"}>
          <img src={caravan ? pilgrims : doves} loading={caravan ? "lazy" : "eager"} decoding="async" alt="" draggable={false} width="600" height="510" />
          {caravan && <PilgrimFlag />}
        </div>
      </div>
    </div>
  );
}
