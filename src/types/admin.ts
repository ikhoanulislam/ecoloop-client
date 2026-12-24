export interface AdminCategory {
  id: string;
  name: string;
  description: string;
  examples: string[];
  pricePerKg: number;
  image: string;
  active: boolean;
}

export interface Operator {
  id: string;
  name: string;
  email: string;
  phone: string;
  areaId: string;
  active: boolean;
}

export interface ServiceArea {
  id: string;
  name: string;
  city: string;
  description: string;
  active: boolean;
}

export interface RecyclingCenter {
  id: string;
  name: string;
  address: string;
  areaId: string;
  active: boolean;
}
