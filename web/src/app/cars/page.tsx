import Image from "next/image";
import Link from "next/link";
import {API} from '@/src/lib/api';
import { Suspense } from "react";

type Listing = {
    id: string; title: string; price: number; year: number;
    mileage:number; location: string; images: {url:string}[];
};

type SearchParams = Promise<Record<string, string | undefined>>;
export default async function CarsPage({searchParams,}:{searchParams: SearchParams}){
    return(
        <main className = "mx-auto max-w-6xl p-4">
            <Suspense fallback={<p className='text-gray-600'>Loading...</p>}>
            <CarsList searchParams={searchParams} />
            </Suspense>
            </main>
    );
}


async function CarsList({searchParams}:{searchParams: SearchParams})
{
    const sp = await searchParams;
    const filters = Object.entries(sp).filter(([,v])=>v) as [string, string][];
    const qs = new URLSearchParams(filters).toString();

    let res: Response;
    try{
    res = await fetch(`${API}/api/listings?${qs}`,{cache: 'no-store'});
    }catch{
      return <p>Cannot reach the server right now</p>
    }

    if(!res.ok){
        return(
            <main className="mx-auto max-w-6xl p-4">
                <p> Could not load any cars. Check your filters and try again</p>
            </main>
        );
    }
    const {items, total, page, pages}=(await res.json()) as{
        items: Listing[]; total: number; page: number; pages: number;
    };

    function pageHref(n: number){
        const params = new URLSearchParams(filters);
        params.set('page',String(n));
        return `/cars?${params.toString()}`;
    }
     return(
        <main className = "mx-auto max-w-6xl p-4">
            <form className="mb-6 grid gap-3 rounded-lg border p-4 sm:grid-cols-3 lg:grid-cols-6">
                 <input name="make" defaultValue={sp.make} placeholder="Make" className="rounded border p-2" />
        <input name="model" defaultValue={sp.model} placeholder="Model" className="rounded border p-2" />
        <input name="minPrice" type="number" min="0" defaultValue={sp.minPrice} placeholder="Min price" className="rounded border p-2" />
        <input name="maxPrice" type="number" min="0" defaultValue={sp.maxPrice} placeholder="Max price" className="rounded border p-2" />
        <select name="sort" defaultValue={sp.sort ?? "newest"} className="rounded border p-2">
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
        <button className="rounded bg-black p-2 text-white">Search</button>

            </form>

            <p className="mb-3 text-sm text-gray-600">{total} cars</p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((c) => (
          <Link key={c.id} href={`/cars/${c.id}`} className="overflow-hidden rounded-lg border hover:shadow">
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

      <div className="mt-6 flex gap-2">
        {page > 1 && (
          <Link className="rounded border px-3 py-1" href={pageHref(page - 1)}>
            Previous
          </Link>
        )}
        {page < pages && (
          <Link className="rounded border px-3 py-1" href={pageHref(page + 1)}>
            Next
          </Link>
        )}
      </div>
        </main>
     )

}