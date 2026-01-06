"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { ThemeProvider, CssBaseline, createTheme } from "@mui/material";
import ToastProvider from "./shared/ToastComponent";

const theme = createTheme({
  palette: { mode: "light", primary: { main: "#2563eb" } },
  shape: { borderRadius: 12 },
});

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <ToastProvider />
        {children}
      </ThemeProvider>
    </NextThemesProvider>
  );
}
