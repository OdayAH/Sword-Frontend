"use client";

import React, { useState, useEffect } from "react";
import { AppBar, Toolbar, Container, Typography, Box, Button } from "@mui/material";
import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { clearAuth } from "@/app/store/authSlice";

interface HeaderProps {
  title?: string;
  showNav?: boolean;
}

export default function Header({ title = "SWORD", showNav = true }: HeaderProps) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const authStatus = useAppSelector((s) => s.auth.status);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    } finally {
      // Clear any stored tokens in localStorage
      try {
        localStorage.removeItem("access_token");
      } catch {}

      // Clear Redux immediately so UI updates even if backend logout fails
      dispatch(clearAuth());

      // Redirect to login page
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

              <Link href="/orders" className="text-gray-700 hover:text-black no-underline">
                <Typography variant="body2" fontWeight={500}>
                  Orders
                </Typography>
              </Link>

              <Link href="/account" className="text-gray-700 hover:text-black no-underline">
                <Typography variant="body2" fontWeight={500}>
                  Account
                </Typography>
              </Link>

              {mounted && !loading && user ? (
                <Button variant="contained" onClick={handleLogout} size="small">
                  Logout
                </Button>
              ) : mounted && !loading ? (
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
