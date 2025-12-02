'use client';

import { useState, useEffect, useCallback } from 'react';

type Token = {
  id: string;
  name: string;
  created_at: string;
};

// A simple modal component for showing the new token
const NewTokenModal = ({ token, onClose }: { token: string; onClose: () => void }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000); // Reset after 2 seconds
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white dark:bg-zinc-900 p-6 rounded-lg shadow-xl w-full max-w-md">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">New Token Generated</h3>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2">
          Please copy your new API token. You will not be able to see it again.
        </p>
        <div className="my-4 p-3 bg-zinc-100 dark:bg-zinc-800 rounded font-mono text-sm text-zinc-800 dark:text-zinc-200 break-all">
          {token}
        </div>
        <div className="flex justify-end gap-4">
          <button
            onClick={handleCopy}
            className="px-4 py-2 rounded-md text-sm font-medium transition-colors bg-blue-600 text-white hover:bg-blue-700"
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md text-sm font-medium transition-colors bg-zinc-200 text-zinc-800 hover:bg-zinc-300 dark:bg-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-600"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default function TokenManager() {
  const [tokens, setTokens] = useState<Token[]>([]);
  const [tokenName, setTokenName] = useState('');
  const [newToken, setNewToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTokens = useCallback(async () => {
    try {
      const response = await fetch('/api/user/tokens');
      if (!response.ok) throw new Error('Failed to fetch tokens.');
      const data = await response.json();
      setTokens(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTokens();
  }, [fetchTokens]);

  const handleGenerateToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenName.trim()) {
      setError('Token name cannot be empty.');
      return;
    }
    setError(null);

    try {
      const response = await fetch('/api/user/tokens', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: tokenName }),
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to generate token.');
      }
      const data = await response.json();
      setNewToken(data.token); // Show the new token in the modal
      setTokenName(''); // Reset input
      fetchTokens(); // Refresh the list
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleDeleteToken = async (id: string) => {
    if (!confirm('Are you sure you want to delete this token? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/user/tokens?id=${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to delete token.');
      }
      setTokens(tokens.filter((token) => token.id !== id)); // Optimistic update
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-sm p-6">
      {newToken && <NewTokenModal token={newToken} onClose={() => setNewToken(null)} />}
      
      <form onSubmit={handleGenerateToken} className="flex items-center gap-4 mb-6">
        <input
          type="text"
          value={tokenName}
          onChange={(e) => setTokenName(e.target.value)}
          placeholder="New token name (e.g., Cherry Studio)"
          className="flex-grow h-10 px-3 rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="flex h-10 items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-black dark:hover:bg-zinc-300"
        >
          Generate New Token
        </button>
      </form>

      {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

      <h3 className="text-lg font-medium text-zinc-800 dark:text-zinc-200 mb-4">Your Tokens</h3>
      {loading ? (
        <p className="text-zinc-500 dark:text-zinc-400">Loading tokens...</p>
      ) : tokens.length > 0 ? (
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {tokens.map((token) => (
            <li key={token.id} className="py-3 flex justify-between items-center">
              <div>
                <p className="font-semibold text-zinc-900 dark:text-zinc-100">{token.name}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-500">
                  Created on: {new Date(token.created_at).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={() => handleDeleteToken(token.id)}
                className="px-3 py-1 text-xs font-medium rounded-md bg-red-600 text-white hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-zinc-500 dark:text-zinc-400">You have not created any API tokens yet.</p>
      )}
    </div>
  );
}