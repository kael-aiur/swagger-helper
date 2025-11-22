'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import DefinitionModal from './DefinitionModal';

type Definition = {
  id: string;
  name: string;
  definition: any;
};

type DefinitionManagerProps = {
  initialDefinitions: Definition[];
  projectId: string;
};

export default function DefinitionManager({ initialDefinitions, projectId }: DefinitionManagerProps) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDefinition, setEditingDefinition] = useState<Definition | null>(null);

  const openCreateModal = () => {
    setEditingDefinition(null);
    setIsModalOpen(true);
  };
  
  const openEditModal = (definition: Definition) => {
    setEditingDefinition(definition);
    setIsModalOpen(true);
  };
  
  const handleDelete = async (definitionId: string) => {
    if (window.confirm('Are you sure you want to delete this definition?')) {
      const response = await fetch(`/api/definitions/${definitionId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        router.refresh();
      } else {
        const data = await response.json();
        alert(`Failed to delete definition: ${data.error || 'Unknown error'}`);
      }
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-sm">
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">Manage Definitions</h2>
          <button onClick={openCreateModal} className="flex h-9 items-center justify-center rounded-md bg-zinc-900 px-3 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-black dark:hover:bg-zinc-300">
            Add Definition
          </button>
        </div>
        
        <div className="mt-4 border-t border-zinc-200 dark:border-zinc-800">
            {initialDefinitions.length > 0 ? (
                <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {initialDefinitions.map(d => (
                        <li key={d.id} className="font-mono text-sm p-3 flex justify-between items-center hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                          <span className="text-zinc-800 dark:text-zinc-200">{d.name}</span>
                          <div className="flex gap-4">
                              <button onClick={() => openEditModal(d)} className="text-xs font-sans text-blue-500 hover:underline">Edit</button>
                              <button onClick={() => handleDelete(d.id)} className="text-xs font-sans text-red-500 hover:underline">Delete</button>
                          </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-center text-zinc-500 py-8">No definitions found for this project. Get started by adding one.</p>
            )}
        </div>
      </div>

      <DefinitionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        projectId={projectId}
        definitionData={editingDefinition}
      />
    </div>
  );
}
