"use client"

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/src/lib/api";


type ApiError = {
    error? : string;
    fieldErrors?: Record<string, string[]>;
};

export default function RegisterPage(){
    const router = useRouter();
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    async function onSubmit(e:React.FormEvent<HTMLFormElement>){
        e.preventDefault();
        setError('');
        const fd = new FormData(e.currentTarget);
        const phone = String(fd.get('phone') || '').trim();
        setBusy(true);

        try{
            await api ('/api/auth/register',{
                method: 'POST',
                body: JSON.stringify({
                    name: fd.get('name'),
                    email: fd.get('email'),
                    password: fd.get('password'),
                    phone: phone || undefined,
                }),

            });
            router.push('/sell');
        }catch(err){
            const apiError = err as ApiError;
            const firstFieldError = apiError.fieldErrors ? Object.values(apiError.fieldErrors).flat()[0]: undefined;
            setError(apiError.error??firstFieldError ?? 'Registration failed');
            setBusy(false);
        }
    }

    return(
        <form onSubmit={onSubmit} className="mx-auto mt-16 flex max-w-sm flex-col gap-3 p-4">
      <h1 className="text-2xl font-bold">Create an account</h1>

      <input
        name="name"
        placeholder="Full name"
        className="rounded border p-2"
        required
        minLength={2}
      />
      <input
        name="email"
        type="email"
        placeholder="Email"
        className="rounded border p-2"
        required
      />
      <input
        name="password"
        type="password"
        placeholder="Password (at least 8 characters)"
        className="rounded border p-2"
        required
        minLength={8}
      />
      <input
        name="phone"
        type="tel"
        placeholder="WhatsApp number, e.g. 254712345678 (optional)"
        className="rounded border p-2"
      />
      <p className="text-xs text-gray-500">
        Buyers use your phone number to contact you on WhatsApp. Include the country code,
        with no + or spaces.
      </p>

      {error && <p className="text-red-600">{error}</p>}

      <button disabled={busy} className="rounded bg-black p-2 text-white disabled:opacity-50">
        {busy ? "Creating account…" : "Sign up"}
      </button>

      <p className="text-sm">
        Already have an account?{" "}
        <Link href="/login" className="underline">
          Log in
        </Link>
      </p>
    </form>
    )
}