export interface Address {
  id: number;
  user_id: number;
  country: string;
  city: string;
  street: string;
  building: string;
  floor: string;
  nickname: string;
  is_default: boolean;
}

export interface AddressCreate {
  country: string;
  city: string;
  street: string;
  building: string;
  floor: string;
  nickname: string;
  is_default?: boolean;
}

export interface AddressUpdate {
  country?: string;
  city?: string;
  street?: string;
  building?: string;
  floor?: string;
  nickname?: string;
  is_default?: boolean;
}
