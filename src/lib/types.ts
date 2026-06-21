export type UserRole = "admin" | "user";

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}
