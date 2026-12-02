"use client";

import React, { useId } from "react";

export interface SearchInputProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function SearchInput({
  label,
  value,
  onChange,
  placeholder = "Search...",
  disabled = false,
}: SearchInputProps) {
  const id = useId();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px", flex: 1, minWidth: 0 }}>
      {label && (
        <label
          htmlFor={id}
          style={{
            fontSize: "var(--text-label-size)",
            fontWeight: 600,
            color: "var(--color-text-heading)",
          }}
        >
          {label}
        </label>
      )}
      <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
        <input
          id={id}
          type="search"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={label ?? placeholder}
          style={{
            width: "100%",
            height: "40px",
            padding: value ? "0 34px 0 12px" : "0 12px",
            borderRadius: "var(--radius-control)",
            border: "1px solid var(--color-border)",
            backgroundColor: "var(--color-surface)",
            color: "var(--color-text-primary)",
            fontSize: "var(--text-label-size)",
          }}
        />
        {value && !disabled && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear search"
            style={{
              position: "absolute",
              right: "8px",
              width: "24px",
              height: "24px",
              border: "none",
              borderRadius: "4px",
              background: "transparent",
              color: "var(--color-text-muted)",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "16px",
              lineHeight: 1,
            }}
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
}
