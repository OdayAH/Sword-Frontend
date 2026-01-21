"use client";

import React from "react";
import { Box, Container, Typography, Divider } from "@mui/material";

interface FooterProps {
  companyName?: string;
  links?: Array<{ label: string; href: string }>;
}

export default function Footer({
  companyName = "SWORD",
  links = [
    { label: "Home", href: "/" },
    { label: "About", href: "/" },
    { label: "Contact", href: "/" },
    { label: "Privacy", href: "/" },
  ],
}: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <Box sx={{ bgcolor: "#f5f5f5", mt: 8 }}>
      <Divider />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
          <Box>
            <Typography variant="h6" fontWeight={800}>
              {companyName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Your trusted platform
            </Typography>
          </Box>

          <Box sx={{ display: "flex", gap: 4 }}>
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-gray-600 hover:text-black no-underline"
              >
                <Typography variant="body2" fontWeight={500}>
                  {link.label}
                </Typography>
              </a>
            ))}
          </Box>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
          © {currentYear} {companyName}. All rights reserved.
        </Typography>
      </Container>
    </Box>
  );
}
