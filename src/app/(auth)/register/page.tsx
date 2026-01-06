"use client";

import * as React from "react";
import Link from "next/link";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { appToast } from "@/app/shared/Toast";

type FormState = {
  name: string;
  email: string;
  password: string;
  date_of_birth: string;
  phone: string;
};

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function calcAge(dobISO: string) {
  const dob = new Date(dobISO);
  if (Number.isNaN(dob.getTime())) return null;

  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();

  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

function validateRegister(payload: FormState): string | null {
  const name = payload.name.trim();
  const email = payload.email.trim();
  const password = payload.password;
  const phone = payload.phone.trim();
  const dob = payload.date_of_birth.trim();

  if (!name || !email || !password || !phone || !countryCode || !dob) {
    return "All fields are required.";
  }

  // name
  if (name.length < 2) {
    return "Name must be at least 2 characters.";
  }

  if (!isValidEmail(email)) {
    return "Please enter a valid email address.";
  }

  if (password.includes(" ")) {
    return "Password cannot contain spaces.";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one capital letter.";
  }
  if (!/[0-9]/.test(password)) {
    return "Password must contain at least one number.";
  }
  if (!/[^a-zA-Z0-9]/.test(password)) {
    return "Password must contain at least one special character.";
  }

  // phone (tight validation for now)
  if (phone.includes(" ")) {
    return "Phone cannot contain spaces.";
  }
  if (!/^\d{7,15}$/.test(phone)) {
    return "Phone must be digits only (7 to 15 numbers).";
  }

  // country code (support 'LB' or '+961')
  if (countryCode.includes(" ")) {
    return "Country code cannot contain spaces.";
  }
  const isCountry2Letters = /^[A-Za-z]{2}$/.test(countryCode);
  if (!isCountry2Letters) {
    return "Country code must be exactly 2 letters (e.g. LB).";
  }

  const age = calcAge(dob);
  if (age === null) {
    return "Date of birth is invalid.";
  }
  if (age < 18) {
    return "You must be 18 or older.";
  }

  return null;
}

export default function RegisterPage() {
  const [loading, setLoading] = React.useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const form = new FormData(e.currentTarget);

    const payload: FormState = {
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
      date_of_birth: String(form.get("date_of_birth") ?? ""),
      phone: String(form.get("phone") ?? "")
    };

    const validationError = validateRegister(payload);
    if (validationError) {
      appToast("error", validationError);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          name: payload.name.trim(),
          email: payload.email.trim(),
          phone: payload.phone.trim(),
          date_of_birth: payload.date_of_birth.trim(),
        }),
      });

      const text = await res.text();
      const data = text ? JSON.parse(text) : null;

      if (!res.ok) {
        throw new Error(data?.message || "Registration failed");
      }

      appToast("success", "Account created. Logging you in...");
      window.location.href = "/account";
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      appToast("error", message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="shadow-sm">
      <CardHeader title="Create account" subheader="Sign up and get started" />

      <CardContent>
        <form onSubmit={onSubmit} noValidate>
          <Stack spacing={1}>
            <TextField name="name" label="Full name" fullWidth />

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
              autoComplete="new-password"
              fullWidth
              helperText="Min 8 chars, 1 uppercase, 1 number, 1 special, no spaces"
            />
            <TextField
              name="date_of_birth"
              label="Date of birth"
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              helperText="You must be 18+"
            />
            <TextField
              name="phone"
              label="Phone"
              fullWidth
              helperText="Digits only, no spaces"
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create account"}
            </Button>

            <div className="flex items-center justify-between">
              <Typography variant="body2" className="text-gray-600">
                Already have an account?
              </Typography>

              <Link href="/login" className="text-blue-600 hover:underline">
                Login
              </Link>
            </div>
          </Stack>
        </form>
      </CardContent>
    </Card>
  );
}
