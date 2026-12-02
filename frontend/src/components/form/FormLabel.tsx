"use client";

import React from "react";
import { useFormFieldContext } from "./FormField";

export interface FormLabelProps
  extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

export function FormLabel({
  htmlFor,
  required,
  children,
  style,
  ...rest
}: FormLabelProps) {
  const ctx = useFormFieldContext();
  return (
    <label
      htmlFor={htmlFor ?? ctx?.inputId}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
        fontSize: "var(--text-label-size)",
        fontWeight: 600,
        lineHeight: "var(--text-label-lh)",
        color: "var(--color-text-heading)",
        ...style,
      }}
      {...rest}
    >
      <span>{children}</span>
      {required && (
        <span aria-hidden="true" style={{ color: "var(--color-error)" }}>
          *
        </span>
      )}
    </label>
  );
}
