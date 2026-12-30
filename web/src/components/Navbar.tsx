"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/src/lib/api";
import { useUser } from "@/src/lib/useUser";

export default function Navbar() {
  const { user, loading, setUser } = useUser();
  const router = useRouter();

  async function logout() {
    await api("/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/cars");
  }

  return (
    <nav className="flex items-center justify-between px-4 py-3">
      <Link href="/cars" className="text-lg font-bold">
        CarMarket
      </Link>

      <div className="flex items-center gap-4">
        <Link href="/cars">Browse</Link>
        <Link href="/sell">Sell</Link>

        {!loading && user && (
          <>
            <Link href="/my-listings">My listings</Link>
            <span className="text-sm text-gray-600">Hi, {user.name}</span>
            <button onClick={logout} className="rounded border px-3 py-1">
              Log out
            </button>
          </>
        )}

        {!loading && !user && (
          <>
            <Link href="/login">Log in</Link>
            <Link href="/register" className="rounded bg-black px-3 py-1 text-white">
              Sign up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}