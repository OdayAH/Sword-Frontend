export type User = {
  id?: string | number;
  name?: string | null;
  email: string;
  date_of_birth?: string | null;
  phone?: string | null;
  token?: string | null;
  dob?: string | null;
  role_id?: number | null;
  role?: { id: number; name: string } | null;
  profile_image?: string | null;
};

export type UpdateUserPatch = {
  name?: string | null;
  date_of_birth?: string | null;
  phone?: string | null;
};
