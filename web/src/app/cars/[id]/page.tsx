import { Suspense } from "react";
import { notFound } from "next/navigation";
import {API} from '@/src/lib/api';
import Image from "next/image";

type Car = {
    id: string;
    title: string;
    price: number;
    year: number;
    mileage: number;
    location: string;
    description: string;
    images: { id: string; url: string }[];
    seller: { id: string; name: string; phone: string | null };
};

// what is shown before the car is loaded

export default function CarPage({params}:{params: Promise<{id: string}>}){
    return(
        <main className="mx-auto max-w-6xl p-4">
            <Suspense fallback = {<p className="text-gray-600">Loading car...</p>}>
                <CarDetails params={params} />
            </Suspense>
        </main>
    );
}

function whatsappNumber(phone: string){
    const digits = phone.replace(/\D/g,'');
    return digits.startsWith('0') ? `+254${digits.slice(1)}` : `+254${digits}`;
}

async function CarDetails({params}:{params: Promise<{id: string}>}){
    const {id} = await params;
    let res: Response;

    try{
      res = await fetch(`${API}/api/listings/${id}`, {cache: 'no-store'});
    }catch{
      return <p> HAving trouble reaching the server </p>
    }

    const 
    if (res.status === 404) notFound();

    if(!res.ok) return <p>Could not load car. Please try again later</p>;

    const car = (await res.json()) as Car;

    return(
         <>
      <div className="grid gap-2 sm:grid-cols-2">
        {car.images.map((img) => (
          <div key={img.id} className="relative aspect-[4/3]">
            <Image
              src={img.url}
              alt={car.title}
              fill
              sizes="(min-width: 640px) 50vw, 100vw"
              className="rounded object-cover"
            />
          </div>
        ))}
      </div>

      <h1 className="mt-4 text-2xl font-bold">{car.title}</h1>
      <p className="text-xl">KES {car.price.toLocaleString()}</p>
      <p className="text-gray-600">
        {car.year} · {car.mileage.toLocaleString()} km · {car.location}
      </p>
      <p className="mt-4 whitespace-pre-line">{car.description}</p>

      <div className="mt-6 rounded border p-4">
        <p className="font-semibold">Seller: {car.seller.name}</p>
        {car.seller.phone && (
          <a
            className="mt-2 inline-block rounded bg-green-600 px-4 py-2 text-white"
            href={`https://wa.me/${whatsappNumber(car.seller.phone)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp seller
          </a>
        )}
      </div>
    </>
    )
}