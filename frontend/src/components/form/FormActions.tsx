import React from "react";

export interface FormActionsProps {
  children: React.ReactNode;
  className?: string;
}

export function FormActions({ children, className = "" }: FormActionsProps) {
  return (
    <div
      className={className}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-3)",
        width: "100%",
        marginTop: "var(--space-1)",
      }}
    >
      {children}
    </div>
  );
}
