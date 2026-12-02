import React from "react";
import styles from "./AuthCard.module.css";

export interface AuthCardProps {
  children: React.ReactNode;
  className?: string;
}

export function AuthCard({ children, className = "" }: AuthCardProps) {
  return <div className={`${styles.card} ${className}`}>{children}</div>;
}
