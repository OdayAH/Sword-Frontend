"use client";

import { Button } from "@mui/material";

export default function LogoutButton() {
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  return (
    <Button variant="contained" onClick={logout} size="large">
      Logout
    </Button>
  );
}
