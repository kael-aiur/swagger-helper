'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const isValidJSON = (str: string) => {
  if (str.trim() === '') return false;
  try {
    JSON.parse(str);
  } catch (e) {
    return false;
  }
  return true;
};

type Path = {
  id: string;
  path_string: string;
  http_method: string;
  definition: any;
};

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  pathData?: Path | null;
};

export default function PathModal({ isOpen, onClose, projectId, pathData }: ModalProps) {
  const router = useRouter();
  const [pathString, setPathString] = useState('');
  const [httpMethod, setHttpMethod] = useState('GET');
  const [definition, setDefinition] = useState('{}');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = pathData != null;

  useEffect(() => {
    if (isOpen) {
      if (isEditing && pathData) {
        setPathString(pathData.path_string);
        setHttpMethod(pathData.http_method);
        setDefinition(JSON.stringify(pathData.definition, null, 2));
      } else {
        setPathString('');
        setHttpMethod('GET');
        setDefinition('{}');
      }
      setError(null);
    }
  }, [pathData, isEditing, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidJSON(definition)) {
      setError('Definition must be valid JSON.');
      return;
    }
    
    setIsLoading(true);
    setError(null);

    const body = {
      path_string: pathString,
      http_method: httpMethod,
      definition: JSON.parse(definition),
    };

    // The PUT/DELETE routes are not yet created, this will fail for now.
    const url = isEditing
      ? `/api/paths/${pathData?.id}`
      : `/api/projects/${projectId}/paths`;
    
    const method = isEditing ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    setIsLoading(false);

    if (response.ok) {
      onClose();
      router.refresh();
    } else {
      const errorData = await response.json();
      setError(errorData.error || `Failed to ${isEditing ? 'update' : 'create'} path.`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-start p-4 overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-xl p-6 w-full max-w-2xl mt-16">
        <h2 className="text-xl font-semibold mb-4 text-zinc-900 dark:text-zinc-100">
          {isEditing ? 'Edit Path' : 'Create New Path'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div className="sm:col-span-2">
              <label htmlFor="path_string" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Path</label>
              <input id="path_string" type="text" placeholder="/users/{id}" value={pathString} onChange={(e) => setPathString(e.target.value)}
                className="w-full font-mono px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100" required />
            </div>
            <div>
              <label htmlFor="http_method" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Method</label>
              <select id="http_method" value={httpMethod} onChange={(e) => setHttpMethod(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100" required>
                <option>GET</option><option>POST</option><option>PUT</option><option>DELETE</option><option>PATCH</option><option>OPTIONS</option><option>HEAD</option>
              </select>
            </div>
          </div>
          <div className="mb-6">
            <label htmlFor="definition" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Definition (JSON)</label>
            <textarea id="definition" value={definition} onChange={(e) => setDefinition(e.target.value)}
              rows={12} className="w-full font-mono text-sm px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100" />
          </div>
          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} disabled={isLoading} className="px-4 py-2 rounded-md text-sm font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={isLoading} className="px-4 py-2 rounded-md text-sm font-medium text-white bg-zinc-900 hover:bg-zinc-700 disabled:opacity-50">
              {isLoading ? 'Saving...' : (isEditing ? 'Save Changes' : 'Create Path')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
