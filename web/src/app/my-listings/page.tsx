"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/src/lib/api";
import { useUser } from "@/src/lib/useUser";

type Status = "ACTIVE" | "SOLD" | "HIDDEN";

type MyListing = {
  id: string;
  title: string;
  price: number;
  year: number;
  status: Status;
  images: { url: string }[];
};

export default function MyListingsPage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const [items, setItems] = useState<MyListing[]>([]);
  const [loaded, setLoaded] = useState(false); // true once the cars have arrived
  const [error, setError] = useState("");

  // Send logged-out visitors to the login page
  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  // Load this seller's listings once we know who they are
  useEffect(() => {
    if (!user) return;
    api<MyListing[]>("/api/listings/mine")
      .then((data) => {
        setItems(data);
        setLoaded(true);
      })
      .catch(() => setError("Could not load your listings."));
  }, [user]);

  async function setStatus(id: string, status: Status) {
    setError("");
    try {
      await api(`/api/listings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      // update the list on screen without reloading
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    } catch {
      setError("Could not update that listing.");
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this listing permanently?")) return;
    setError("");
    try {
      await api(`/api/listings/${id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch {
      setError("Could not delete that listing.");
    }
  }

  if (loading || !user) return <p className="p-4">Loading…</p>;

  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="mb-4 text-2xl font-bold">My listings</h1>
      {error && <p className="mb-3 text-red-600">{error}</p>}

      {loaded && items.length === 0 && (
        <p>
          You have no listings yet. <Link href="/sell" className="underline">Post your first car</Link>.
        </p>
      )}

      <div className="flex flex-col gap-3">
        {items.map((c) => (
          <div key={c.id} className="flex items-center gap-4 rounded-lg border p-3">
            <div className="relative h-20 w-28 shrink-0 bg-gray-100">
              {c.images[0] && (
                <Image
                  src={c.images[0].url}
                  alt={c.title}
                  fill
                  sizes="112px"
                  className="rounded object-cover"
                />
              )}
            </div>

            <div className="flex-1">
              <Link href={`/cars/${c.id}`} className="font-semibold hover:underline">
                {c.title}
              </Link>
              <p className="text-sm text-gray-600">
                KES {c.price.toLocaleString()} · {c.status}
              </p>
            </div>

            <div className="flex gap-2">
              {c.status === "ACTIVE" ? (
                <button onClick={() => setStatus(c.id, "SOLD")} className="rounded border px-3 py-1">
                  Mark sold
                </button>
              ) : (
                <button onClick={() => setStatus(c.id, "ACTIVE")} className="rounded border px-3 py-1">
                  Reactivate
                </button>
              )}
              <button onClick={() => remove(c.id)} className="rounded border border-red-600 px-3 py-1 text-red-600">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}