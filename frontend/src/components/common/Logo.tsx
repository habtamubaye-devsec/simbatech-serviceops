import React from "react";

export interface LogoProps {
  tone?: "light" | "dark";
}

export function Logo({ tone = "dark" }: LogoProps) {
  const brandColor = tone === "light" ? "#FFFFFF" : "var(--color-primary)";
  const subColor =
    tone === "light"
      ? "rgba(255, 255, 255, 0.72)"
      : "var(--color-text-muted)";

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        lineHeight: 1,
        userSelect: "none",
      }}
    >
      <span
        style={{
          fontSize: "20px",
          fontWeight: 700,
          letterSpacing: "-0.025em",
          color: brandColor,
        }}
      >
        simbatech
      </span>
      <span
        style={{
          marginTop: "4px",
          fontSize: "9.5px",
          fontWeight: 600,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          color: subColor,
        }}
      >
        SERVICEOPS
      </span>
    </div>
  );
}
