"use client";

import * as React from "react";
import { Shield, type LucideIcon } from "lucide-react";

// ─── Types partagés ─────────────────────────────────────────────────────────

interface BaseBackgroundProps {
  /** Classes additionnelles appliquées sur le conteneur externe */
  className?: string;
  /** Affiche/masque les orbes flottants (défaut: true) */
  showOrbs?: boolean;
  /** Coupe les animations (orbes, shimmer, pulsation) sans masquer les éléments */
  reducedMotion?: boolean;
  /** Contenu à superposer par-dessus le fond */
  children?: React.ReactNode;
}

/** Retourne la classe d'animation fournie, ou "" si reducedMotion est actif */
function motionClass(className: string, reducedMotion: boolean) {
  return reducedMotion ? "" : className;
}

// ─── CompteBackground ───────────────────────────────────────────────────────

export interface CompteBackgroundProps extends BaseBackgroundProps {
  /** Affiche/masque l'illustration réseau en rotation (défaut: true) */
  showIllustration?: boolean;
}

export function CompteBackground({
  className,
  showOrbs = true,
  showIllustration = true,
  reducedMotion = false,
  children,
}: CompteBackgroundProps) {
  return (
    <div
      className={`absolute inset-0 overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50/70 to-indigo-100/90 ${className ?? ""}`}
    >
      {showOrbs && (
        <>
          <div
            className={`${motionClass("settings-orb-1", reducedMotion)} absolute w-96 h-96 rounded-full bg-blue-400/20 blur-[90px] pointer-events-none`}
            style={{ top: "-20%", right: "-8%" }}
          />
          <div
            className={`${motionClass("settings-orb-2", reducedMotion)} absolute w-64 h-64 rounded-full bg-indigo-400/18 blur-[70px] pointer-events-none`}
            style={{ bottom: "-5%", right: "10%" }}
          />
          <div
            className={`${motionClass("settings-orb-3", reducedMotion)} absolute w-52 h-52 rounded-full bg-blue-300/15 blur-[60px] pointer-events-none`}
            style={{ top: "30%", left: "2%" }}
          />
        </>
      )}

      {showIllustration && (
        <div
          className="absolute pointer-events-none"
          style={{ right: "-30px", top: "50%", transform: "translateY(-50%)" }}
        >
          <div className={motionClass("settings-spin-slow", reducedMotion)}>
            <svg width="380" height="380" viewBox="0 0 380 380" fill="none" className="text-blue-600/[0.055]">
              <circle cx="190" cy="190" r="178" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="190" cy="190" r="128" stroke="currentColor" strokeWidth="1" />
              <circle cx="190" cy="190" r="78" stroke="currentColor" strokeWidth="1" />
              <circle cx="190" cy="138" r="38" stroke="currentColor" strokeWidth="1.5" />
              <path d="M112 305 Q190 262 268 305" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="38" cy="98" r="9" fill="currentColor" />
              <circle cx="342" cy="98" r="9" fill="currentColor" />
              <circle cx="190" cy="18" r="9" fill="currentColor" />
              <circle cx="190" cy="362" r="6" fill="currentColor" />
              <line x1="190" y1="18" x2="38" y2="98" stroke="currentColor" strokeWidth="1" strokeDasharray="6 5" />
              <line x1="190" y1="18" x2="342" y2="98" stroke="currentColor" strokeWidth="1" strokeDasharray="6 5" />
              <line x1="38" y1="98" x2="112" y2="305" stroke="currentColor" strokeWidth="1" strokeDasharray="6 5" />
              <line x1="342" y1="98" x2="268" y2="305" stroke="currentColor" strokeWidth="1" strokeDasharray="6 5" />
            </svg>
          </div>
        </div>
      )}

      {children}
    </div>
  );
}

// ─── AccordsBackground ──────────────────────────────────────────────────────

export interface AccordsBackgroundProps extends BaseBackgroundProps {
  /** Affiche/masque le balayage lumineux (défaut: true) */
  showShimmer?: boolean;
  /** Affiche/masque l'illustration de document (défaut: true) */
  showIllustration?: boolean;
}

export function AccordsBackground({
  className,
  showOrbs = true,
  showShimmer = true,
  showIllustration = true,
  reducedMotion = false,
  children,
}: AccordsBackgroundProps) {
  return (
    <div
      className={`absolute inset-0 overflow-hidden bg-gradient-to-br from-slate-50 via-amber-50/70 to-orange-100/80 ${className ?? ""}`}
    >
      {showOrbs && (
        <>
          <div
            className={`${motionClass("settings-orb-1", reducedMotion)} absolute w-80 h-80 rounded-full bg-amber-400/18 blur-[80px] pointer-events-none`}
            style={{ top: "-15%", right: "-5%" }}
          />
          <div
            className={`${motionClass("settings-orb-3", reducedMotion)} absolute w-52 h-52 rounded-full bg-orange-400/14 blur-[65px] pointer-events-none`}
            style={{ bottom: "5%", right: "15%" }}
          />
          <div
            className={`${motionClass("settings-orb-2", reducedMotion)} absolute w-40 h-40 rounded-full bg-amber-300/12 blur-[50px] pointer-events-none`}
            style={{ top: "50%", left: "0%" }}
          />
        </>
      )}

      {showShimmer && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className={`${motionClass("settings-shimmer", reducedMotion)} absolute top-0 bottom-0 w-48 bg-gradient-to-r from-transparent via-amber-300/[0.13] to-transparent`}
          />
        </div>
      )}

      {showIllustration && (
        <div
          className="absolute pointer-events-none"
          style={{ right: "2%", top: "50%", transform: "translateY(-50%)" }}
        >
          <svg width="230" height="290" viewBox="0 0 230 290" fill="none" className="text-amber-700/[0.065]">
            <rect x="35" y="28" width="180" height="240" rx="10" stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
            <rect x="18" y="14" width="180" height="240" rx="10" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
            <rect x="2" y="2" width="180" height="240" rx="10" stroke="currentColor" strokeWidth="2" />
            <rect x="22" y="25" width="95" height="10" rx="5" fill="currentColor" />
            <rect x="22" y="48" width="142" height="4" rx="2" fill="currentColor" opacity="0.5" />
            <rect x="22" y="60" width="122" height="4" rx="2" fill="currentColor" opacity="0.5" />
            <rect x="22" y="72" width="132" height="4" rx="2" fill="currentColor" opacity="0.5" />
            <rect x="22" y="92" width="80" height="8" rx="4" fill="currentColor" opacity="0.7" />
            <rect x="22" y="112" width="142" height="4" rx="2" fill="currentColor" opacity="0.4" />
            <rect x="22" y="124" width="110" height="4" rx="2" fill="currentColor" opacity="0.4" />
            <rect x="22" y="148" width="75" height="4" rx="2" fill="currentColor" opacity="0.5" />
            <rect x="22" y="195" width="48" height="2" rx="1" fill="currentColor" />
            <rect x="22" y="205" width="65" height="5" rx="2" fill="currentColor" opacity="0.4" />
            <rect x="22" y="220" width="55" height="2" rx="1" fill="currentColor" opacity="0.3" />
          </svg>
        </div>
      )}

      {children}
    </div>
  );
}

// ─── SecurityBackground ─────────────────────────────────────────────────────

export interface SecurityBackgroundProps extends BaseBackgroundProps {
  /** Affiche/masque l'icône + les anneaux pulsés (défaut: true) */
  showShield?: boolean;
  /** Icône affichée au centre des anneaux (défaut: Shield) */
  icon?: LucideIcon;
}

export function SecurityBackground({
  className,
  showOrbs = true,
  showShield = true,
  icon: Icon = Shield,
  reducedMotion = false,
  children,
}: SecurityBackgroundProps) {
  return (
    <div
      className={`absolute inset-0 overflow-hidden bg-gradient-to-br from-slate-50 via-emerald-50/70 to-teal-100/90 ${className ?? ""}`}
    >
      {showOrbs && (
        <>
          <div
            className={`${motionClass("settings-orb-2", reducedMotion)} absolute w-80 h-80 rounded-full bg-emerald-400/18 blur-[80px] pointer-events-none`}
            style={{ top: "-15%", right: "-5%" }}
          />
          <div
            className={`${motionClass("settings-orb-3", reducedMotion)} absolute w-56 h-56 rounded-full bg-teal-400/15 blur-[65px] pointer-events-none`}
            style={{ bottom: "5%", right: "20%" }}
          />
          <div
            className={`${motionClass("settings-orb-1", reducedMotion)} absolute w-44 h-44 rounded-full bg-emerald-300/12 blur-[50px] pointer-events-none`}
            style={{ top: "40%", left: "0%" }}
          />
        </>
      )}

      {showShield && (
        <div className="absolute pointer-events-none" style={{ right: "7%", top: "50%", transform: "translateY(-50%)" }}>
          <div className="relative w-40 h-40">
            <div
              className={`${motionClass("settings-pulse-ring", reducedMotion)} border-[1.5px] border-emerald-400/30`}
              style={{ animationDelay: "0s" }}
            />
            <div
              className={`${motionClass("settings-pulse-ring", reducedMotion)} border-[1.5px] border-emerald-400/22`}
              style={{ animationDelay: "1s" }}
            />
            <div
              className={`${motionClass("settings-pulse-ring", reducedMotion)} border-[1.5px] border-emerald-400/14`}
              style={{ animationDelay: "2s" }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <Icon size={70} className="text-emerald-500/[0.14]" strokeWidth={1} />
            </div>
          </div>
        </div>
      )}

      {children}
    </div>
  );
}
