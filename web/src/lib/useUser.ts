"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { api } from "./api";

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
};

export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname(); // the current page's URL path, e.g. "/cars"

  useEffect(() => {
    api<User>("/api/auth/me")
      .then(setUser) // logged in: save the user
      .catch(() => setUser(null)) // 401 error: nobody is logged in
      .finally(() => setLoading(false));
  }, [pathname]); // run again whenever the page changes

  return { user, loading, setUser };
}
