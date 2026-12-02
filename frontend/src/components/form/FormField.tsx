"use client";

import React, { createContext, useContext, useId } from "react";

interface FormFieldContextValue {
  inputId: string;
  errorId: string;
  helperId: string;
  hasError: boolean;
}

const FormFieldContext = createContext<FormFieldContextValue | null>(null);

export function useFormFieldContext(): FormFieldContextValue | null {
  return useContext(FormFieldContext);
}

export interface FormFieldProps {
  id?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}

export function FormField({
  id,
  error,
  children,
  className = "",
}: FormFieldProps) {
  const generated = useId();
  const inputId = id ?? `field-${generated}`;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  return (
    <FormFieldContext.Provider
      value={{
        inputId,
        errorId,
        helperId,
        hasError: Boolean(error),
      }}
    >
      <div
        className={className}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "6px",
          width: "100%",
        }}
      >
        {children}
      </div>
    </FormFieldContext.Provider>
  );
}
