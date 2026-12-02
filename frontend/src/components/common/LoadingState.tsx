import React from "react";
import { Spinner } from "@/components/ui/Spinner";

export interface LoadingStateProps {
  message?: string;
}

export function LoadingState({
  message = "Loading your session...",
}: LoadingStateProps) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "var(--space-3)",
        padding: "var(--space-8) var(--space-4)",
        color: "var(--color-text-secondary)",
        textAlign: "center",
      }}
    >
      <Spinner size="md" label={message} />
      <p style={{ margin: 0, fontSize: "var(--text-body-size)" }}>{message}</p>
    </div>
  );
}
