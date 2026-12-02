import React from "react";
import { Alert } from "@/components/ui/Alert";

export interface SuccessStateProps {
  message: string;
  action?: React.ReactNode;
}

export function SuccessState({ message, action }: SuccessStateProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      <Alert variant="success">{message}</Alert>
      {action}
    </div>
  );
}
