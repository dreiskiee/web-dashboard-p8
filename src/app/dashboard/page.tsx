'use client';

import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { getToken, logoutUser } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

import { API_BASE } from '@/lib/config';

interface Position {
  position_id?: number;
  position_code: string;
  position_name: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [positionCode, setPositionCode] = useState('');
  const [positionName, setPositionName] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push('/login');
      return;
    }
    fetchPositions();
  }, []);

  function authHeader() {
    const token = getToken();
    return {
      'Content-Type': 'application/json',
      Authorization: token ? `Bearer ${token}` : '',
    };
  }

  async function fetchPositions() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/positions`, {
        method: 'GET',
        headers: authHeader(),
      });

      if (res.status === 401) {
        logoutUser();
        router.push('/login');
        return;
      }

      if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
      const data = await res.json();
      setPositions(data);
    } catch (e: any) {
      setError(e.message || 'Failed to fetch positions');
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateOrUpdate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const payload: Position = { position_code: positionCode, position_name: positionName };

    try {
      let res: Response;
      if (editingId) {
        res = await fetch(`${API_BASE}/positions/${editingId}`, {
          method: 'PUT',
          headers: authHeader(),
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(`${API_BASE}/positions`, {
          method: 'POST',
          headers: authHeader(),
          body: JSON.stringify(payload),
        });
      }

      if (res.status === 401) {
        logoutUser();
        router.push('/login');
        return;
      }

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.message || `Request failed: ${res.status}`);
      }

      setPositionCode('');
      setPositionName('');
      setEditingId(null);
      await fetchPositions();
    } catch (e: any) {
      setError(e?.message || 'Save failed');
    }
  }

  function startEdit(p: Position) {
    setEditingId(p.position_id ?? null);
    setPositionCode(p.position_code);
    setPositionName(p.position_name);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleDelete(id?: number) {
    if (!id) return;
    if (!confirm('Delete this position?')) return;
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/positions/${id}`, {
        method: 'DELETE',
        headers: authHeader(),
      });

      if (res.status === 401) {
        logoutUser();
        router.push('/login');
        return;
      }

      if (!res.ok) throw new Error(`Delete failed: ${res.status}`);
      await fetchPositions();
    } catch (e: any) {
      setError(e?.message || 'Delete failed');
    }
  }

  function handleCancelEdit() {
    setEditingId(null);
    setPositionCode('');
    setPositionName('');
  }

  function handleLogout() {
    logoutUser();
    router.push('/login');
  }

  return (
    <div className="min-h-screen flex flex-col items-center p-4 md:p-8 bg-gray-50">
      <header className="w-full max-w-3xl flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Positions Dashboard</h1>

        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => fetchPositions()}>
            Refresh
          </Button>

          <Button
            variant="destructive"
            className="text-white"
            onClick={handleLogout}
          >
            Logout
          </Button>
        </div>
      </header>

      <Card className="w-full max-w-3xl rounded-xl shadow-sm border border-blue-200 mb-8">
        <CardContent>
          <h2 className="text-lg font-medium mb-4 text-gray-900">
            {editingId ? 'Edit Position' : 'Create Position'}
          </h2>

          <form onSubmit={handleCreateOrUpdate} className="flex flex-col md:flex-row gap-4">
            <Input
              placeholder="Position Code"
              value={positionCode}
              onChange={(e) => setPositionCode(e.target.value)}
              required
              className="rounded-md border border-blue-200 bg-white focus:ring-blue-300 focus:border-blue-300"
            />

            <Input
              placeholder="Position Name"
              value={positionName}
              onChange={(e) => setPositionName(e.target.value)}
              required
              className="rounded-md border border-blue-200 bg-white focus:ring-blue-300 focus:border-blue-300"
            />

            <div className="flex gap-2">
              <Button
                type="submit"
                className="bg-blue-600 text-white hover:bg-blue-700 rounded-md font-semibold px-6 py-2"
              >
                {editingId ? 'Update' : 'Create'}
              </Button>

              {editingId && (
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-md px-4 py-2 border border-blue-200 text-gray-600 hover:bg-gray-100"
                  onClick={handleCancelEdit}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>

          {error && <p className="text-red-600 text-sm mt-3">{error}</p>}
        </CardContent>
      </Card>

      <section className="w-full max-w-3xl">
        <h2 className="text-lg font-medium mb-4 text-gray-900">
          Positions List {loading && '(Loading...)'}
        </h2>

        <div className="overflow-x-auto bg-white border border-blue-200 rounded-xl shadow-sm">
          <table className="w-full text-left divide-y divide-gray-200">
            <thead className="bg-blue-50">
              <tr>
                <th className="px-4 py-3 text-sm font-semibold text-gray-700">ID</th>
                <th className="px-4 py-3 text-sm font-semibold text-gray-700">Code</th>
                <th className="px-4 py-3 text-sm font-semibold text-gray-700">Name</th>
                <th className="px-4 py-3 text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {positions.length === 0 && !loading && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-sm text-gray-400">
                    No positions found.
                  </td>
                </tr>
              )}

              {positions.map((p) => (
                <tr key={p.position_id}>
                  <td className="px-4 py-3 text-sm text-gray-800">{p.position_id}</td>
                  <td className="px-4 py-3 text-sm text-gray-800">{p.position_code}</td>
                  <td className="px-4 py-3 text-sm text-gray-800">{p.position_name}</td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-gray-700 border border-blue-200 hover:bg-gray-100"
                        onClick={() => startEdit(p)}
                      >
                        Edit
                      </Button>

                      <Button
                        variant="destructive"
                        size="sm"
                        className="bg-red-600 hover:bg-red-700 text-white rounded-md px-3 py-1"
                        onClick={() => handleDelete(p.position_id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
