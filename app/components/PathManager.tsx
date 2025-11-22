'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import PathModal from './PathModal';

type Path = {
  id: string;
  path_string: string;
  http_method: string;
  definition: any;
};

type PathManagerProps = {
  initialPaths: Path[];
  projectId: string;
};

const httpMethodColors: { [key: string]: string } = {
    GET: 'text-green-600 dark:text-green-400',
    POST: 'text-blue-600 dark:text-blue-400',
    PUT: 'text-yellow-600 dark:text-yellow-400',
    DELETE: 'text-red-600 dark:text-red-400',
    PATCH: 'text-purple-600 dark:text-purple-400',
    DEFAULT: 'text-gray-600 dark:text-gray-400',
}

export default function PathManager({ initialPaths, projectId }: PathManagerProps) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPath, setEditingPath] = useState<Path | null>(null);

  const openCreateModal = () => {
    setEditingPath(null);
    setIsModalOpen(true);
  };
  
  const openEditModal = (path: Path) => {
    setEditingPath(path);
    setIsModalOpen(true);
  };
  
  const handleDelete = async (pathId: string) => {
    if (window.confirm('Are you sure you want to delete this path? This action cannot be undone.')) {
      const response = await fetch(`/api/paths/${pathId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        router.refresh();
      } else {
        const data = await response.json();
        alert(`Failed to delete path: ${data.error || 'Unknown error'}`);
      }
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-sm">
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">Manage Paths</h2>
          <button onClick={openCreateModal} className="flex h-9 items-center justify-center rounded-md bg-zinc-900 px-3 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-black dark:hover:bg-zinc-300">
            Add Path
          </button>
        </div>
        
        <div className="mt-4 border-t border-zinc-200 dark:border-zinc-800">
            {initialPaths.length > 0 ? (
                <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {initialPaths.map(p => (
                        <li key={p.id} className="font-mono text-sm p-3 flex justify-between items-center hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                        <div>
                            <span className={`w-16 inline-block text-center font-bold ${httpMethodColors[p.http_method] || httpMethodColors.DEFAULT}`}>{p.http_method.toUpperCase()}</span> 
                            <span className="ml-4 text-zinc-800 dark:text-zinc-200">{p.path_string}</span>
                        </div>
                        <div className="flex gap-4">
                            <button onClick={() => openEditModal(p)} className="text-xs font-sans text-blue-500 hover:underline">Edit</button>
                            <button onClick={() => handleDelete(p.id)} className="text-xs font-sans text-red-500 hover:underline">Delete</button>
                        </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-center text-zinc-500 py-8">No paths found for this project. Get started by adding one.</p>
            )}
        </div>
      </div>

      <PathModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        projectId={projectId}
        pathData={editingPath}
      />
    </div>
  );
}
