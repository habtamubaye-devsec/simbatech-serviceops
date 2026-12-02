import React from "react";
import { Alert } from "@/components/ui/Alert";

export interface ErrorStateProps {
  message: string;
  action?: React.ReactNode;
}

export function ErrorState({ message, action }: ErrorStateProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      <Alert variant="error">{message}</Alert>
      {action}
    </div>
  );
}
