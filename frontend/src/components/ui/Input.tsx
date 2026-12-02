"use client";

import React, { forwardRef } from "react";
import styles from "./Input.module.css";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
  isValid?: boolean;
  rightAdornment?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { hasError = false, isValid = false, rightAdornment, className = "", ...rest },
  ref
) {
  const showValidCheck = isValid && !hasError && !rightAdornment;
  const hasAdornment = Boolean(rightAdornment || showValidCheck);

  const inputClasses = [
    styles.input,
    hasError ? styles.error : "",
    isValid && !hasError ? styles.valid : "",
    hasAdornment ? styles.withRightAdornment : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={styles.wrapper}>
      <input
        ref={ref}
        aria-invalid={hasError || undefined}
        className={inputClasses}
        {...rest}
      />
      {rightAdornment && (
        <span className={styles.rightAdornment}>{rightAdornment}</span>
      )}
      {showValidCheck && (
        <span
          className={`${styles.rightAdornment} ${styles.validIcon}`}
          aria-hidden="true"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
      )}
    </div>
  );
});
