"use client"

import { useState } from "react";
import { useRouter } from "next/navigation";
import {api} from '@/src/lib/api';


export default function LoginPage(){

    const router = useRouter();
    const [error, setError] = useState('');

    async function onSubmit(e: React.FormEvent<HTMLFormElement>){
        e.preventDefault();
        setError('');

        const fd = new FormData(e.currentTarget);
        try{
            await api('/api/auth/login',{
                method: 'POST',
                body: JSON.stringify({
                    email: fd.get('email'),
                    password: fd.get('password'),
                }),
            });
            router.push('/sell');
        }catch(err){
            setError((err as {error?: string}).error || 'Login failed');

        }}
        return(
            <form onSubmit={onSubmit} className="mx-auto mt-16 flex max-w-sm flex-col gap-3 p-4">
      <h1 className="text-2xl font-bold">Log in</h1>
      <input name="email" type="email" placeholder="Email" className="rounded border p-2" required />
      <input name="password" type="password" placeholder="Password" className="rounded border p-2" required />
      {error && <p className="text-red-600">{error}</p>}
      <button className="rounded bg-black p-2 text-white">Log in</button>
    </form>
        );
        }
