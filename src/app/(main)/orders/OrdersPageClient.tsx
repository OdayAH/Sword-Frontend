"use client";

import React, { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Box,
  Paper,
  CircularProgress,
  Alert,
  Chip,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";

import type { ServiceRequest, RequestStatus } from "@/types/request";
import { appToast } from "@/app/shared/Toast";

import type { User } from "@/types/user";
import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { fetchRequests, updateRequestStatus } from "@/app/store/requestsSlice";

function isProvider(user: Pick<User, "role_id" | "role"> | null | undefined) {
  if (!user) return false;
  return user.role_id === 2 || String(user.role?.name || "").toLowerCase() === "provider";
}

function getStatusColor(status: RequestStatus): "warning" | "success" | "error" {
  switch (status) {
    case "pending":
      return "warning";
    case "approved":
      return "success";
    case "declined":
      return "error";
    default:
      return "warning";
  }
}

function getStatusLabel(status: RequestStatus): string {
  switch (status) {
    case "pending":
      return "Pending";
    case "approved":
      return "Approved";
    case "declined":
      return "Declined";
    default:
      return status;
  }
}

export default function OrdersPageClient() {
  const dispatch = useAppDispatch();

  const user = useAppSelector((s) => s.auth.user);
  const { items: requests, status, error } = useAppSelector((s) => s.requests);

  const loading = status === "loading";
  const provider = isProvider(user);

  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchRequests());
    }
  }, [dispatch, status]);

  const handleUpdateStatus = async (request: ServiceRequest, newStatus: "approved" | "declined") => {
    try {
      setUpdatingId(request.id);
      await dispatch(updateRequestStatus({ id: request.id, status: newStatus })).unwrap();
      appToast("success", `Request ${newStatus} successfully`);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      appToast("error", message);
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading && requests.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 4, display: "flex", justifyContent: "center" }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={900} sx={{ mb: 1 }}>
          Orders
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {provider ? "Requests for your services" : "Your service requests"}
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          <Typography variant="body2">{error}</Typography>
        </Alert>
      )}

      {requests.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography color="text.secondary">
            {provider ? "No requests for your services yet" : "You haven't made any requests yet"}
          </Typography>
        </Paper>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Service Name</TableCell>
                {provider ? (
                  <TableCell>Requester</TableCell>
                ) : (
                  <TableCell>Provider</TableCell>
                )}
                <TableCell>Price</TableCell>
                <TableCell>Status</TableCell>
                {provider && <TableCell align="right">Actions</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {requests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell>
                    <Typography fontWeight={600}>
                      {request.service?.name ?? "Unknown Service"}
                    </Typography>
                  </TableCell>
                  {provider ? (
                    <TableCell>
                      {request.user?.name || request.user?.email || "Unknown User"}
                    </TableCell>
                  ) : (
                    <TableCell>
                      {request.service?.provider?.name || request.service?.provider?.email || "Unknown Provider"}
                    </TableCell>
                  )}
                  <TableCell>
                    <Typography fontWeight={600} color="primary">
                      ${request.service?.price ?? 0}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusLabel(request.status)}
                      color={getStatusColor(request.status)}
                      size="small"
                    />
                  </TableCell>
                  {provider && (
                    <TableCell align="right">
                      {request.status === "pending" ? (
                        <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
                          <Button
                            size="small"
                            variant="contained"
                            color="success"
                            disabled={updatingId === request.id}
                            onClick={() => handleUpdateStatus(request, "approved")}
                          >
                            {updatingId === request.id ? "..." : "Approve"}
                          </Button>
                          <Button
                            size="small"
                            variant="contained"
                            color="error"
                            disabled={updatingId === request.id}
                            onClick={() => handleUpdateStatus(request, "declined")}
                          >
                            {updatingId === request.id ? "..." : "Decline"}
                          </Button>
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          —
                        </Typography>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Container>
  );
}
