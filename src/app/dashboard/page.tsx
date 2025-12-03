"use client";
import { getToken } from '@/lib/auth';
import { jwtDecode } from 'jwt-decode';
import React, { useEffect } from 'react';

interface JwtPayload {
    sub: number; username: string; role: string; exp: number; iat: number;
}

export default function DashboardHome() {

    const token = getToken();
    let username = 'Guest';

    if (token) {
        try {
            const decoded = jwtDecode<JwtPayload>(token);

            if (decoded.username) {
                username = decoded.username;
            }
        } catch (e) {
            console.error("Token decoding failed:", e);
        }
    }

    return (
        <div className="p-6 bg-[#f0f2f5] min-h-screen">

            <h2 className="text-2xl font-semibold mb-2 text-blue-700">
                Welcome, {username}
            </h2>

            {token && (
                <>
                    <p className="text-blue-800 font-medium">Your Bearer Token:</p>
                    <pre className="p-2 bg-blue-50 border border-blue-200 rounded-md text-xs mt-2 break-all">
                        {token}
                    </pre>
                </>
            )}
        </div>
    );
};
