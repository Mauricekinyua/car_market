import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { API } from "@/src/lib/api";

// The shape of one car, so the editor can help us and catch typos
type Listing = {
  id: string;
  title: string;
  price: number;
  year: number;
  mileage: number;
  location: string;
  images: { url: string }[];
};

// Ask the API for the 6 newest cars.
// try/catch means: if the API is down, don't crash the page, just show no cars.
async function getLatest(): Promise<Listing[]> {
  try {
    const res = await fetch(`${API}/api/listings?limit=6`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return data.items;
  } catch {
    return [];
  }
}

const popularMakes = ["Toyota", "Nissan", "Mazda", "Subaru", "Honda","Tesla","BMW","Audi"];

// The slow part: fetches the cars, then shows them as cards
async function LatestCars() {
  const latest = await getLatest();

  if (latest.length === 0) {
    return (
      <p className="text-gray-600">
        No cars to show yet.
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {latest.map((c) => (
        <Link
          key={c.id}
          href={`/cars/${c.id}`}
          className="overflow-hidden rounded-lg border hover:shadow"
        >
          <div className="relative aspect-[4/3] bg-gray-100">
            {c.images[0] && (
              <Image
                src={c.images[0].url}
                alt={c.title}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover"
              />
            )}
          </div>
          <div className="p-3">
            <p className="text-lg font-semibold">KES {c.price.toLocaleString()}</p>
            <p>{c.title}</p>
            <p className="text-sm text-gray-600">
              {c.year} · {c.mileage.toLocaleString()} km · {c.location}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

// The home page itself: shows right away, with only the car grid waiting
export default function HomePage() {
  return (
    <main>
      {/* Hero section: big headline and search box */}
      <section className="bg-gray-900 px-4 py-16 text-center text-white">
        <h1 className="text-3xl font-bold sm:text-5xl">Find your next car</h1>
        <p className="mt-3 text-gray-300">Buy and sell cars directly with owners.</p>

        {/* A plain form: submitting it opens /cars?make=...&maxPrice=... */}
        <form
          action="/cars"
          className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row bg-amber-50 rounded-2xl"
        >
          <input
            name="make"
            placeholder="Make (e.g. Toyota)"
            className="flex-1 rounded-2xl p-3 text-black focus:outline-none focus:ring-0"
          />
          <input
            name="maxPrice"
            type="number"
            placeholder="Max price (KES)"
            className="flex-1 rounded-2xl p-3 text-black focus:outline-none focus:ring-0"
          />
          <button className="rounded-2xl bg-green-600 px-6 py-3 font-semibold">
            Search
          </button>
        </form>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {popularMakes.map((make) => (
            <Link
              key={make}
              href={`/cars?make=${make}`}
              className="rounded-full border border-gray-500 px-4 py-1 text-sm hover:bg-gray-800"
            >
              {make}
            </Link>
          ))}
        </div>
      </section>

      {/* Latest listings */}
      <section className="mx-auto max-w-6xl p-4 py-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Latest cars</h2>
          <Link href="/cars" className="underline">
            View all
          </Link>
        </div>

        <Suspense fallback={<p className="text-gray-600">Loading cars...</p>}>
          <LatestCars />
        </Suspense>
      </section>

      {/* Call to action for sellers */}
      <section className="bg-gray-100 px-4 py-10 text-center">
        <h2 className="text-2xl font-bold">Got a car to sell?</h2>
        <p className="mt-2 text-gray-600">Post a listing in a few minutes.</p>
        <Link
          href="/sell"
          className="mt-4 inline-block rounded bg-black px-6 py-3 text-white"
        >
          Sell your car
        </Link>
      </section>
    </main>
  );
}