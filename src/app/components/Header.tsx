"use client";

import React from "react";
import { AppBar, Toolbar, Container, Typography, Box, Button } from "@mui/material";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clearAuth, loadMe } from "@/store/slices/authSlice";

interface HeaderProps {
  title?: string;
  showNav?: boolean;
}

function isProvider(user: any) {
  if (!user) return false;
  return user.role_id === 2 || String(user.role?.name || "").toLowerCase() === "provider";
}

export default function Header({ title = "SWORD", showNav = true }: HeaderProps) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const authStatus = useAppSelector((s) => s.auth.status);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    } finally {
      // Clear Redux immediately so UI updates even if backend logout fails
      dispatch(clearAuth());

      // Re-check auth from server (optional, but helps keep UI consistent)
      dispatch(loadMe());

      // Redirect
      window.location.href = "/login";
    }
  };

  const loading = authStatus === "loading";

  return (
    <AppBar position="static" sx={{ bgcolor: "#ffffff", color: "inherit", boxShadow: 1 }}>
      <Container maxWidth="lg">
        <Toolbar sx={{ display: "flex", justifyContent: "space-between", px: 0 }}>
          <Link href="/" className="no-underline">
            <Typography variant="h5" fontWeight={900} sx={{ cursor: "pointer", color: "inherit" }}>
              {title}
            </Typography>
          </Link>

          {showNav && (
            <Box sx={{ display: "flex", gap: 3, alignItems: "center" }}>
              <Link href="/services" className="text-gray-700 hover:text-black no-underline">
                <Typography variant="body2" fontWeight={500}>
                  Services
                </Typography>
              </Link>

              <Link href="/account" className="text-gray-700 hover:text-black no-underline">
                <Typography variant="body2" fontWeight={500}>
                  Account
                </Typography>
              </Link>

              {!loading && user ? (
                <Button variant="contained" onClick={handleLogout} size="small">
                  Logout
                </Button>
              ) : !loading ? (
                <Link href="/login" className="text-gray-700 hover:text-black no-underline">
                  <Typography variant="body2" fontWeight={500}>
                    Login
                  </Typography>
                </Link>
              ) : null}
            </Box>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}
