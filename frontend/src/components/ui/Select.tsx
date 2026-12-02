"use client";

import React, { forwardRef } from "react";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  options: SelectOption[];
  size?: "compact" | "md";
  hasError?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    { options, size = "compact", hasError = false, style, className = "", ...rest },
    ref
  ) {
    const height = size === "md" ? "var(--control-height)" : "40px";

    return (
      <div
        className={className}
        style={{ position: "relative", display: "inline-flex", width: "100%" }}
      >
        <select
          ref={ref}
          aria-invalid={hasError || undefined}
          style={{
            width: "100%",
            height,
            padding: "0 34px 0 12px",
            backgroundColor: "var(--color-surface)",
            color: "var(--color-text-primary)",
            border: `1px solid ${
              hasError ? "var(--color-error)" : "var(--color-border)"
            }`,
            borderRadius: "var(--radius-control)",
            fontSize: "var(--text-label-size)",
            fontWeight: 500,
            appearance: "none",
            cursor: "pointer",
            ...style,
          }}
          {...rest}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          style={{
            position: "absolute",
            right: "11px",
            top: "50%",
            transform: "translateY(-50%)",
            pointerEvents: "none",
            color: "var(--color-text-secondary)",
          }}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>
    );
  }
);
