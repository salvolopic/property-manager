"use client";

import { useTheme as useThemeContext } from "@/components/theme/ThemeProvider";

export function useTheme() {
  return useThemeContext();
}
