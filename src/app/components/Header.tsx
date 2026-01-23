"use client";

import React from "react";
import { AppBar, Toolbar, Container, Typography, Box, Button } from "@mui/material";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface HeaderProps {
  title?: string;
  showNav?: boolean;
}

export default function Header({ title = "SWORD", showNav = true }: HeaderProps) {
  const router = useRouter();
  const [user, setUser] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const checkAuth = async () => {
      const hasClientToken =
        typeof document !== "undefined" &&
        document.cookie.includes("access_token_client=");

      if (!hasClientToken) {
        setUser(null);
        setLoading(false);
        return;
      }else{
        setUser(null);
      }
      try {
        const res = await fetch("/api/me", { credentials: "include" });
        if (res.ok) {
          const userData = await res.json();
          setUser(userData);
        }
      } catch (err) {
        console.error("Auth check failed:", err);
        setUser(null)
      } finally {
        setLoading(false);
      }
    };

    void checkAuth();
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    router.push("/login");
    router.refresh();
  };

  return (
    <AppBar position="static" sx={{ bgcolor: "#ffffff", color: "inherit", boxShadow: 1 }}>
      <Container maxWidth="lg">
        <Toolbar sx={{ display: "flex", justifyContent: "space-between", px: 0 }}>
          <Link href="/" className="no-underline">
            <Typography
              variant="h5"
              fontWeight={900}
              sx={{ cursor: "pointer", color: "inherit" }}
            >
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
