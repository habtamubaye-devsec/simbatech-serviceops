"use client";

import React from "react";
import { SearchInput } from "./SearchInput";
import { Select, type SelectOption } from "@/components/ui/Select";
import styles from "./FilterBar.module.css";

export interface FilterConfig {
  id: string;
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
}

export interface FilterBarProps {
  searchLabel?: string;
  searchPlaceholder: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  filters?: FilterConfig[];
  summaryText?: string;
  hasActiveFilters?: boolean;
  onClearFilters?: () => void;
}

export function FilterBar({
  searchLabel,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  filters = [],
  summaryText,
  hasActiveFilters = false,
  onClearFilters,
}: FilterBarProps) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.controlsRow}>
        <div className={styles.searchWrap}>
          <SearchInput
            label={searchLabel}
            value={searchValue}
            onChange={onSearchChange}
            placeholder={searchPlaceholder}
          />
        </div>

        {filters.length > 0 && (
          <div className={styles.selectsRow}>
            {filters.map((filter) => (
              <div key={filter.id} className={styles.selectItem}>
                <Select
                  aria-label={filter.label}
                  value={filter.value}
                  options={filter.options}
                  onChange={(e) => filter.onChange(e.target.value)}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {(summaryText || (hasActiveFilters && onClearFilters)) && (
        <div className={styles.metaRow}>
          {summaryText && <span className={styles.summary}>{summaryText}</span>}
          {hasActiveFilters && onClearFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className={styles.clearBtn}
            >
              Clear filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
