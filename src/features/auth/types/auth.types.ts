export type UserRole = "ADMIN" | "PARENT";

export type User = {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string | null;
  role: UserRole;
};

export type LoginRequest = {
  identifier: string;
  password: string;
};

export type RegisterRequest = {
  name: string;
  email: string;
  phone: string;
  address?: string;
  password: string;
  confirmPassword: string;
};

export type SessionTokens = {
  accessToken: string;
  refreshToken: string;
};

export type LoginData = SessionTokens & { user: User };

export type LoginResponse = {
  success: boolean;
  message: string;
  data: LoginData;
};
