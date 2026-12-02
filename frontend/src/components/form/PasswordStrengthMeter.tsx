"use client";

import React from "react";
import { evaluatePasswordStrength } from "@/utils/validation";
import styles from "./PasswordStrengthMeter.module.css";

export interface PasswordStrengthMeterProps {
  password: string;
}

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const evaluation = evaluatePasswordStrength(password);

  const segmentColor =
    evaluation.level === "strong"
      ? "var(--color-success)"
      : evaluation.level === "good"
        ? "var(--color-accent)"
        : evaluation.level === "fair"
          ? "var(--color-warning)"
          : evaluation.score > 0
            ? "var(--color-error)"
            : "var(--color-border-subtle)";

  const labelColor =
    evaluation.level === "strong"
      ? "var(--color-success)"
      : evaluation.level === "good"
        ? "var(--color-accent)"
        : evaluation.level === "fair"
          ? "var(--color-warning)"
          : password.length > 0
            ? "var(--color-error)"
            : "var(--color-text-muted)";

  const rules = [
    { key: "len", label: "At least 12 characters", met: evaluation.minLength },
    {
      key: "case",
      label: "Uppercase and lowercase letters",
      met: evaluation.upperAndLower,
    },
    {
      key: "sym",
      label: "A number and a symbol",
      met: evaluation.numberAndSymbol,
    },
  ];

  return (
    <div className={styles.container} aria-live="polite">
      <div className={styles.bars} role="img" aria-label={`Password strength: ${password ? evaluation.label : "Not entered"}`}>
        {[1, 2, 3, 4].map((segment) => {
          const active = password.length > 0 && evaluation.score >= segment;
          return (
            <span
              key={segment}
              className={styles.bar}
              style={{
                backgroundColor: active
                  ? segmentColor
                  : "var(--color-border-subtle)",
              }}
            />
          );
        })}
      </div>

      <div className={styles.strengthText} style={{ color: labelColor }}>
        Password strength: {password.length > 0 ? evaluation.label : "Enter password"}
      </div>

      <ul className={styles.rules}>
        {rules.map((rule) => (
          <li
            key={rule.key}
            className={`${styles.rule} ${rule.met ? styles.ruleMet : ""}`}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {rule.met ? (
                <polyline points="3.5 8.5 6.5 11.5 12.5 5" />
              ) : (
                <circle cx="8" cy="8" r="2.2" />
              )}
            </svg>
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
