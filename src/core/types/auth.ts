export interface User {
  id: string;
  name: string;
  imageUrl: string | null;
  token: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  city: string;
  country: string;
  description?: string;
  gender: Gender;
  dateOfBirth: string;
}

export enum Gender {
  Male = 1,
  Female = 2,
}
