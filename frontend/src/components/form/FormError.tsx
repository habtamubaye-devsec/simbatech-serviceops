"use client";

import React from "react";
import { useFormFieldContext } from "./FormField";

export interface FormErrorProps {
  id?: string;
  children?: React.ReactNode;
}

export function FormError({ id, children }: FormErrorProps) {
  const ctx = useFormFieldContext();
  if (!children) return null;

  return (
    <p
      id={id ?? ctx?.errorId}
      role="alert"
      style={{
        margin: 0,
        fontSize: "var(--text-caption-size)",
        lineHeight: "var(--text-caption-lh)",
        color: "var(--color-error)",
        fontWeight: 500,
      }}
    >
      {children}
    </p>
  );
}
