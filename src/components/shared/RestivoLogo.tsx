import React from "react";

interface RestivoLogoProps {
  className?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  showWordmark?: boolean;
  showTagline?: boolean;
  variant?: "teal" | "white" | "monochrome";
}

/**
 * Restivo Official Brand Logo.
 * Concept: Geometric serving cloche and connected table node with lowercase "restivo" wordmark.
 * Colors: Teal (#0D9488) and Blue (#2563EB).
 */
export function RestivoLogo({
  className = "",
  size = "md",
  showWordmark = true,
  showTagline = false,
  variant = "teal",
}: RestivoLogoProps) {
  const iconDimensions = {
    xs: 18,
    sm: 24,
    md: 32,
    lg: 40,
    xl: 52,
  }[size];

  const textSize = {
    xs: "text-sm",
    sm: "text-base",
    md: "text-lg",
    lg: "text-2xl",
    xl: "text-3xl",
  }[size];

  const taglineSize = {
    xs: "text-[8px]",
    sm: "text-[9px]",
    md: "text-[10px]",
    lg: "text-xs",
    xl: "text-sm",
  }[size];

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Geometric Table & Connected Node Icon */}
      <svg
        width={iconDimensions}
        height={iconDimensions}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-300 group-hover:scale-105"
      >
        <defs>
          <linearGradient id="restivoTealBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0D9488" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id="restivoPlate" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0D9488" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#0D9488" stopOpacity="0.8" />
          </linearGradient>
        </defs>

        {/* Outer Rounded Geometric Container */}
        <rect
          width="48"
          height="48"
          rx="12"
          fill={variant === "white" ? "#FFFFFF" : "url(#restivoTealBlue)"}
        />

        {/* Geometric Table / Cloche & Connected System Mark */}
        {/* Top Handle / Node */}
        <circle
          cx="24"
          cy="14"
          r="2.5"
          fill={variant === "white" ? "#0D9488" : "#FFFFFF"}
        />

        {/* Elegant Dome Cloche Curve */}
        <path
          d="M13 25C13 18.9249 17.9249 16 24 16C30.0751 16 35 18.9249 35 25"
          stroke={variant === "white" ? "#0D9488" : "#FFFFFF"}
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Horizontal Table / Plate Baseline */}
        <rect
          x="10"
          y="27"
          width="28"
          height="3"
          rx="1.5"
          fill={variant === "white" ? "#2563EB" : "#99F6E4"}
        />

        {/* Connected Table Pedestal / System Node */}
        <path
          d="M20 30L17 36H31L28 30"
          fill={variant === "white" ? "#0D9488" : "#FFFFFF"}
          fillOpacity="0.9"
        />

        {/* Base Connected Anchor */}
        <rect
          x="15"
          y="35"
          width="18"
          height="2"
          rx="1"
          fill={variant === "white" ? "#2563EB" : "#99F6E4"}
        />
      </svg>

      {/* Wordmark: lowercase "restivo" */}
      {showWordmark && (
        <div className="flex flex-col leading-tight">
          <span
            className={`font-black tracking-tight font-sans lowercase ${textSize} ${
              variant === "white"
                ? "text-white"
                : "text-[#172033] dark:text-slate-100"
            }`}
          >
            restivo
          </span>
          {showTagline && (
            <span
              className={`font-medium tracking-tight whitespace-nowrap text-muted-foreground ${taglineSize}`}
            >
              One Platform. Complete Restaurant Control.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
