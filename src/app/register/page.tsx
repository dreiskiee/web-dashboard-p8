'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

import { API_BASE } from '@/lib/config';

import { FormEvent } from 'react';

export default function RegisterPage() {

    const router = useRouter();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState(''); // fixed typo
    const [error, setError] = useState('');

    async function handleRegister(e: FormEvent) {
        e.preventDefault();
        setError('');

        const res = await fetch(`${API_BASE}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json'},
            body: JSON.stringify({ username, password }),
        });

        const data = await res.json();
        if (!res.ok) {
            setError(data.message || 'Register failed');
            return;
        }

        router.push('/login');
    }

    return (
        <div className="flex items-center justify-center h-screen bg-[#f0f2f5]">
            <Card className="w-full max-w-sm p-8 rounded-3xl shadow-xl border border-gray-200 bg-white">
                <CardContent>
                    <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">Create Account</h1>

                    <form onSubmit={handleRegister} className="space-y-5">
                        <Input
                            placeholder="Username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="rounded-2xl bg-gray-100 border border-gray-300 px-4 py-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition"
                        />
                        <Input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="rounded-2xl bg-gray-100 border border-gray-300 px-4 py-3 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition"
                        />

                        {error && <p className="text-red-500 text-sm text-center">{error}</p>}

                        <Button
                            className="w-full rounded-2xl bg-blue-600 text-white font-semibold py-3 hover:bg-blue-700 transition"
                            type="submit"
                        >
                            Register
                        </Button>
                    </form>

                    <Button
                        variant="link"
                        className="mt-4 w-full text-center text-blue-600 hover:text-blue-700"
                        onClick={() => router.push('/login')}
                    >
                        Back to Login
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
