"use client";

import React from "react";

export interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label: string;
  id?: string;
}

export function ToggleSwitch({
  checked,
  onChange,
  disabled = false,
  label,
  id,
}: ToggleSwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        width: "40px",
        height: "22px",
        padding: "2px",
        borderRadius: "9999px",
        border: "none",
        backgroundColor: checked ? "var(--color-accent)" : "#CBD5E1",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.55 : 1,
        flexShrink: 0,
        transition: "background-color var(--transition-fast)",
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: "18px",
          height: "18px",
          borderRadius: "9999px",
          backgroundColor: "#FFFFFF",
          boxShadow: "0 1px 2px rgba(15, 41, 66, 0.2)",
          transform: checked ? "translateX(18px)" : "translateX(0)",
          transition: "transform var(--transition-fast)",
        }}
      />
    </button>
  );
}
