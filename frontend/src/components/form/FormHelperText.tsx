"use client";

import React from "react";
import { useFormFieldContext } from "./FormField";

export interface FormHelperTextProps {
  id?: string;
  children: React.ReactNode;
}

export function FormHelperText({ id, children }: FormHelperTextProps) {
  const ctx = useFormFieldContext();
  return (
    <p
      id={id ?? ctx?.helperId}
      style={{
        margin: 0,
        fontSize: "var(--text-caption-size)",
        lineHeight: "var(--text-caption-lh)",
        color: "var(--color-text-muted)",
      }}
    >
      {children}
    </p>
  );
}
