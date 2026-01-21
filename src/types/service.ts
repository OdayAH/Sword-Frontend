export type Service = {
  id?: number;
  name: string;
  description: string;
  price: number;
  status: boolean | string; 
  provider_id?: number;
  provider?: {
    id: number;
    name: string;
    email: string;
  } | null;
};
