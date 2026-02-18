export type RequestStatus = "pending" | "approved" | "declined";

export type ServiceRequest = {
  id: number;
  user_id: number;
  service_id: number;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
  user?: {
    id: number;
    name: string;
    email: string;
  } | null;
  service?: {
    id: number;
    name: string;
    description: string;
    price: number;
    status: boolean;
    provider?: {
      id: number;
      name: string;
      email: string;
    } | null;
  } | null;
};

export type RequestCreate = {
  service_id: number;
};

export type RequestStatusUpdate = {
  status: "approved" | "declined";
};
