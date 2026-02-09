const isDev = process.env.NODE_ENV === "development";

export const API_URL = isDev
  ? "http://localhost:3001"
  : process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
