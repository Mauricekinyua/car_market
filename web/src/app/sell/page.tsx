"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/src/lib/api";

// The two shapes of error message our backend can send back
type ApiError = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

// The permission slip our backend gives us for uploading to Cloudinary
type Signature = {
  timestamp: number;
  folder: string;
  signature: string;
  apiKey: string;
  cloudName: string;
};

// The choices shown in the dropdown menus
const FUEL_TYPES = ["Petrol", "Diesel", "Hybrid", "Electric"];
const TRANSMISSIONS = ["Automatic", "Manual"];
const BODY_TYPES = ["Sedan", "SUV", "Hatchback", "Pickup", "Van", "Wagon", "Coupe"];

const MAX_PHOTOS = 10;
const MAX_PHOTO_MB = 10;

// Sends ONE photo straight to Cloudinary and returns the photo's web address
async function uploadPhoto(file: File, sig: Signature): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  form.append("api_key", sig.apiKey);
  form.append("timestamp", String(sig.timestamp));
  form.append("folder", sig.folder);
  form.append("signature", sig.signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
    { method: "POST", body: form }
  );
  if (!res.ok) {
  // Cloudinary explains the problem in its reply, e.g. { error: { message: "Invalid api_key" } }
  const body = await res.json().catch(() => null);
  const reason = body?.error?.message ?? res.statusText;
  console.error("Cloudinary upload failed:", res.status, body);
  throw { error: `Photo upload failed (${res.status}): ${reason}` };
}

  const data = await res.json();
  return data.secure_url as string;
}

export default function SellPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false); // true once we know the visitor is logged in
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // When the page opens, check the visitor is logged in. If not, send them to /login.
  useEffect(() => {
    api("/api/auth/me")
      .then(() => setReady(true))
      .catch(() => router.replace("/login"));
  }, [router]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); // stop the browser from reloading the page
    setError("");

    // Read everything typed into the form (do this before any waiting)
    const fd = new FormData(e.currentTarget);
    const files = (fd.getAll("photos") as File[]).filter((f) => f.size > 0);

    // Check the photos before sending anything
    if (files.length === 0) return setError("Please add at least one photo.");
    if (files.length > MAX_PHOTOS) return setError(`You can add up to ${MAX_PHOTOS} photos.`);
    if (files.some((f) => f.size > MAX_PHOTO_MB * 1024 * 1024)) {
      return setError(`Each photo must be smaller than ${MAX_PHOTO_MB} MB.`);
    }

    setBusy(true);
    try {
      // 1. Get a permission slip from our backend
      const sig = await api<Signature>("/api/uploads/signature");

      // 2. Upload all photos to Cloudinary (the order is kept)
      const images = await Promise.all(files.map((f) => uploadPhoto(f, sig)));

      // 3. Create the listing, using the photo addresses we got back
      const car = await api<{ id: string }>("/api/listings", {
        method: "POST",
        body: JSON.stringify({
          title: fd.get("title"),
          description: fd.get("description"),
          price: Number(fd.get("price")),
          make: fd.get("make"),
          model: fd.get("model"),
          year: Number(fd.get("year")),
          mileage: Number(fd.get("mileage")),
          fuelType: fd.get("fuelType"),
          transmission: fd.get("transmission"),
          bodyType: fd.get("bodyType"),
          location: fd.get("location"),
          images,
        }),
      });

      // 4. Show the new listing
      router.push(`/cars/${car.id}`);
    } catch (err) {
      const apiErr = err as ApiError;
      const firstFieldError = apiErr.fieldErrors
        ? Object.values(apiErr.fieldErrors).flat()[0]
        : undefined;
      setError(apiErr.error ?? firstFieldError ?? "Could not post your car. Please try again.");
      setBusy(false);
    }
  }

  // While we check the login, show a short message
  if (!ready) return <p className="p-4">Checking your login…</p>;

  return (
    <form onSubmit={onSubmit} className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 p-4">
      <h1 className="text-2xl font-bold">Sell your car</h1>

      <input name="title" placeholder="Title, e.g. 2015 Toyota Axio, clean" className="rounded border p-2" required minLength={3} maxLength={120} />

      <div className="grid gap-3 sm:grid-cols-2">
        <input name="make" placeholder="Make, e.g. Toyota" className="rounded border p-2" required />
        <input name="model" placeholder="Model, e.g. Axio" className="rounded border p-2" required />
        <input name="year" type="number" placeholder="Year" min={1950}  className="rounded border p-2" required />
        <input name="mileage" type="number" placeholder="Mileage (km)" min={0} className="rounded border p-2" required />
        <input name="price" type="number" placeholder="Price (KES)" min={1} className="rounded border p-2" required />
        <input name="location" placeholder="Location, e.g. Nairobi" className="rounded border p-2" required minLength={2} />

        <select name="fuelType" className="rounded border p-2" defaultValue="" required>
          <option value="" disabled>Fuel type</option>
          {FUEL_TYPES.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
        <select name="transmission" className="rounded border p-2" defaultValue="" required>
          <option value="" disabled>Transmission</option>
          {TRANSMISSIONS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select name="bodyType" className="rounded border p-2 sm:col-span-2" defaultValue="" required>
          <option value="" disabled>Body type</option>
          {BODY_TYPES.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      </div>

      <textarea name="description" placeholder="Describe the car: condition, service history, any extras…" rows={6} className="rounded border p-2" required minLength={10} maxLength={5000} />

      <div>
        <label className="mb-1 block text-sm font-medium">Photos (up to {MAX_PHOTOS}, {MAX_PHOTO_MB} MB each)</label>
        <input name="photos" type="file" accept="image/*" multiple className="w-full rounded border p-2" />
        <p className="mt-1 text-xs text-gray-500">The first photo is the cover image.</p>
      </div>

      {error && <p className="text-red-600">{error}</p>}

      <button disabled={busy} className="rounded bg-black p-2 text-white disabled:opacity-50">
        {busy ? "Posting your car…" : "Post my car"}
      </button>
    </form>
  );
}