"use client";

import { Container, Box, Typography, Button } from "@mui/material";
import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "60vh",
          textAlign: "center",
        }}
      >
        <Typography variant="h1" fontWeight={900} sx={{ mb: 2, fontSize: "4rem" }}>
          401
        </Typography>
        <Typography variant="h4" fontWeight={700} sx={{ mb: 2 }}>
          Unauthorized
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          You need to be logged in to access this page. Please log in to continue.
        </Typography>
        <Box sx={{ display: "flex", gap: 2 }}>
          <Link href="/login" passHref>
            <Button variant="contained">
              Log In
            </Button>
          </Link>
          <Link href="/" passHref>
            <Button variant="outlined">
              Back to Home
            </Button>
          </Link>
        </Box>
      </Box>
    </Container>
  );
}
