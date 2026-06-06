import React from "react";

interface BrandingLogoProps {
  className?: string;
  variant?: "horizontal" | "stacked" | "symbol-only";
  light?: boolean;
  size?: "sm" | "md" | "lg";
}

export default function BrandingLogo({
  className = "",
  variant = "horizontal",
  light = false,
  size = "md"
}: BrandingLogoProps) {
  const blueColor = light ? "#60a5fa" : "#0d47a1"; // Deep corporate blue or lighter on dark
  const textDarkColor = light ? "#f3f4f6" : "#111827"; // Slate gray or dark charcoal

  const getSizing = () => {
    switch (size) {
      case "sm":
        return { w: 140, h: 42, iconSize: 32 };
      case "lg":
        return { w: 280, h: 110, iconSize: 84 };
      default:
        return { w: 190, h: 60, iconSize: 48 };
    }
  };

  const { w, h, iconSize } = getSizing();

  // Reusable vector rendering of the two iconic perspective towers from WRP Construtora's logo
  const renderIcon = (sz: number) => {
    return (
      <svg
        id="wrp-logo-symbol"
        width={sz}
        height={sz * 0.8}
        viewBox="0 0 100 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="transition-all duration-300 transform hover:scale-105"
      >
        {/* Left Tower in perspective */}
        <path
          d="M10 32 L46 8 L46 72 L10 52 Z"
          fill="#111827"
          stroke={textDarkColor}
          strokeWidth="0.5"
        />
        {/* Horizontal parallel lines for left tower */}
        <line x1="10" y1="36" x2="46" y2="15" stroke={blueColor} strokeWidth="2.5" />
        <line x1="10" y1="40" x2="46" y2="21" stroke="#FFFFFF" strokeWidth="2.5" />
        <line x1="10" y1="44" x2="46" y2="28" stroke={blueColor} strokeWidth="2.5" />
        <line x1="10" y1="48" x2="46" y2="35" stroke="#FFFFFF" strokeWidth="2.5" />
        <line x1="10" y1="52" x2="46" y2="42" stroke={blueColor} strokeWidth="2.5" />
        <line x1="10" y1="56" x2="46" y2="49" stroke="#FFFFFF" strokeWidth="2.5" />
        <line x1="10" y1="60" x2="46" y2="56" stroke={blueColor} strokeWidth="2.5" />
        <line x1="10" y1="64" x2="46" y2="63" stroke="#FFFFFF" strokeWidth="2.5" />

        {/* Right Tower in perspective */}
        <path
          d="M50 8 L86 32 L86 52 L50 72 Z"
          fill="#111827"
          stroke={textDarkColor}
          strokeWidth="0.5"
        />
        {/* Horizontal parallel lines for right tower */}
        <line x1="50" y1="15" x2="86" y2="36" stroke={blueColor} strokeWidth="2.5" />
        <line x1="50" y1="21" x2="86" y2="40" stroke="#FFFFFF" strokeWidth="2.5" />
        <line x1="50" y1="28" x2="86" y2="44" stroke={blueColor} strokeWidth="2.5" />
        <line x1="50" y1="35" x2="86" y2="48" stroke="#FFFFFF" strokeWidth="2.5" />
        <line x1="50" y1="42" x2="86" y2="52" stroke={blueColor} strokeWidth="2.5" />
        <line x1="50" y1="49" x2="86" y2="56" stroke="#FFFFFF" strokeWidth="2.5" />
        <line x1="50" y1="56" x2="86" y2="60" stroke={blueColor} strokeWidth="2.5" />
        <line x1="50" y1="63" x2="86" y2="64" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>
    );
  };

  if (variant === "symbol-only") {
    return <div className={`inline-flex items-center justify-center ${className}`}>{renderIcon(iconSize)}</div>;
  }

  if (variant === "stacked") {
    return (
      <div id="wrp-logo-container" className={`flex flex-col items-center text-center ${className}`}>
        {renderIcon(iconSize * 1.2)}
        <div className="mt-2 flex flex-col items-center">
          <span
            id="wrp-logo-text-stacked"
            className="text-3xl font-extrabold tracking-wider leading-none select-none"
            style={{ color: blueColor, fontFamily: "system-ui, -apple-system, sans-serif" }}
          >
            WRP
          </span>
          <span
            id="wrp-logo-sub-stacked"
            className="text-xs font-medium tracking-[0.38em] uppercase leading-relaxed mt-1 select-none"
            style={{ color: textDarkColor }}
          >
            construtora
          </span>
          <span className="text-[9px] text-[#8c94a0] uppercase tracking-[0.15em] font-mono mt-0.5 select-none md:mt-1">
            e engenharia
          </span>
        </div>
      </div>
    );
  }

  // default: horizontal layout, beautiful for navbar
  return (
    <div id="wrp-logo-container" className={`flex items-center gap-3 md:gap-4 ${className}`}>
      <div className="flex-shrink-0">{renderIcon(iconSize)}</div>
      <div className="flex flex-col justify-center">
        <span
          id="wrp-logo-text-horiz"
          className="text-2xl md:text-3xl font-extrabold tracking-[0.05em] leading-none mb-1 select-none"
          style={{ color: blueColor, fontFamily: "system-ui, -apple-system, sans-serif" }}
        >
          WRP
        </span>
        <span
          id="wrp-logo-sub-horiz"
          className="text-[10px] md:text-xs font-bold tracking-[0.22em] uppercase leading-none select-none"
          style={{ color: textDarkColor }}
        >
          construtora
        </span>
      </div>
    </div>
  );
}
