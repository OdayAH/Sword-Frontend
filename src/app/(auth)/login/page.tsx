"use client";

import * as React from "react";
import Link from "next/link";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  TextField,
  Typography,
  Stack,
} from "@mui/material";
import { appToast } from "@/app/shared/Toast";

export default function LoginPage() {
  const [loading, setLoading] = React.useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const form = new FormData(e.currentTarget);

    const payload = {
      email: String(form.get("email") || ""),
      password: String(form.get("password") || ""),
    };

    if (!payload.email || !payload.password) {
      appToast("error", "Email and password are required.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const text = await res.text();
      const data = text ? JSON.parse(text) : null;

      if (!res.ok) {
        throw new Error(data?.message || "Login failed");
      }

      appToast("success", "Logged in successfully!");
      window.location.href = "/account";
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      appToast("error", message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="shadow-sm">
      <CardHeader title="Login" subheader="Welcome back. Enter your details." />
      <CardContent>
        <form onSubmit={onSubmit} noValidate>
          <Stack spacing={3}>
            <TextField
              name="email"
              label="Email"
              type="email"
              autoComplete="email"
              fullWidth
            />

            <TextField
              name="password"
              label="Password"
              type="password"
              autoComplete="current-password"
              fullWidth
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={loading}
              size="large"
            >
              {loading ? "Logging in..." : "Login"}
            </Button>

            <div className="flex items-center justify-between">
              <Typography variant="body2" className="text-gray-600">
                Don’t have an account?
              </Typography>

              <Link className="text-blue-600 hover:underline" href="/register">
                Register
              </Link>
            </div>
          </Stack>
        </form>
      </CardContent>
    </Card>
  );
}
