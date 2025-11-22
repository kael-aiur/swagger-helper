'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const isValidJSON = (str: string) => {
  if (str.trim() === '') return false;
  try { JSON.parse(str); } catch (e) { return false; }
  return true;
};

type Definition = {
  id: string;
  name: string;
  definition: any;
};

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  definitionData?: Definition | null;
};

export default function DefinitionModal({ isOpen, onClose, projectId, definitionData }: ModalProps) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [definition, setDefinition] = useState('{}');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = definitionData != null;

  useEffect(() => {
    if (isOpen) {
      if (isEditing && definitionData) {
        setName(definitionData.name);
        setDefinition(JSON.stringify(definitionData.definition, null, 2));
      } else {
        setName('');
        setDefinition(`{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    }
  }
}`);
      }
      setError(null);
    }
  }, [definitionData, isEditing, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidJSON(definition)) {
      setError('Definition must be valid JSON.');
      return;
    }
    
    setIsLoading(true);
    setError(null);

    const body = { name, definition: JSON.parse(definition) };

    const url = isEditing
      ? `/api/definitions/${definitionData?.id}`
      : `/api/projects/${projectId}/definitions`;
    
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
      setError(errorData.error || `Failed to ${isEditing ? 'update' : 'create'} definition.`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-start p-4 overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-xl p-6 w-full max-w-2xl mt-16">
        <h2 className="text-xl font-semibold mb-4 text-zinc-900 dark:text-zinc-100">
          {isEditing ? 'Edit Definition' : 'Create New Definition'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="name" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Name</label>
            <input id="name" type="text" placeholder="User" value={name} onChange={(e) => setName(e.target.value)}
              className="w-full font-mono px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100" required />
          </div>
          <div className="mb-6">
            <label htmlFor="definition" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Definition (JSON Schema)</label>
            <textarea id="definition" value={definition} onChange={(e) => setDefinition(e.target.value)}
              rows={12} className="w-full font-mono text-sm px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100" />
          </div>
          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} disabled={isLoading} className="px-4 py-2 rounded-md text-sm font-medium hover:bg-zinc-200">Cancel</button>
            <button type="submit" disabled={isLoading} className="px-4 py-2 rounded-md text-sm font-medium text-white bg-zinc-900 hover:bg-zinc-700 disabled:opacity-50">
              {isLoading ? 'Saving...' : (isEditing ? 'Save Changes' : 'Create Definition')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
