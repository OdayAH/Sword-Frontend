"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { ThemeProvider, CssBaseline, createTheme } from "@mui/material";
import ToastProvider from "./shared/ToastComponent";

import { Provider as ReduxProvider } from "react-redux";
import { store } from "@/store/store";
import { loadMe } from "@/store/slices/authSlice";

const theme = createTheme({
  palette: { mode: "light", primary: { main: "#2563eb" } },
  shape: { borderRadius: 12 },
});

export default function Providers({ children }: { children: React.ReactNode }) {

    React.useEffect(() => {
    store.dispatch(loadMe());
  }, []);

  return (
    <ReduxProvider store={store}>
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <ToastProvider />
        {children}
      </ThemeProvider>
    </NextThemesProvider>
    </ReduxProvider>
  );
}
