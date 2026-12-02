const API_URL = "https://v2.api.noroff.dev";

export async function registerUser(
  name: string,
  email: string,
  password: string,
) {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      name,
      email,
      password,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.errors?.[0]?.message || "Registration failed");
  }
  return result.data;
}

export async function loginUser(email: string, password: string) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      email,
      password,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.errors?.[0]?.message || "Login failed");
  }

  return result.data;
}

export interface UserSession {
  name: string;
  email: string;
  accessToken: string;
  avatar?: {
    url: string;
    alt: string;
  };
  banner?: {
    url: string;
    alt: string;
  };
}

export function saveUserSession(user: UserSession): void {
  localStorage.setItem("user", JSON.stringify(user));
}

export function getUserSession(): UserSession | null {
  const user = localStorage.getItem("user");

  if (!user) {
    return null;
  }

  return JSON.parse(user) as UserSession;
}

export function logoutUser(): void {
  localStorage.removeItem("user");
}
