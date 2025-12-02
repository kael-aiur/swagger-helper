'use client';

import { useState } from 'react';
import Link from 'next/link';
import CreateProjectModal from './CreateProjectModal';
import TokenManager from './TokenManager';

// Re-using the Project type definition
type Project = {
  id: string;
  name: string;
  description: string | null;
  openapi_version: string;
  created_at: string;
};

type ProjectClientPageProps = {
  initialProjects: Project[];
};

export default function ProjectClientPage({ initialProjects }: ProjectClientPageProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  // In a more complex app, you might use this state for optimistic updates
  const projects = initialProjects;

  return (
    <>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-semibold text-black dark:text-zinc-50">
          Swagger Helper Projects
        </h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex h-10 items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-black dark:hover:bg-zinc-300"
        >
          Create New Project
        </button>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-sm">
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {projects.length > 0 ? (
            projects.map((project) => (
              <Link key={project.id} href={`/projects/${project.id}`} className="block">
                <li className="p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                  <h2 className="font-semibold text-lg text-zinc-900 dark:text-zinc-100">{project.name}</h2>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                    {project.description || 'No description provided.'}
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-zinc-500 dark:text-zinc-500">
                        <span>
                          OpenAPI: <span className="font-mono bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">{project.openapi_version}</span>
                        </span>
                        <span>
                          Created: {new Date(project.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </li>
                  </Link>
                ))
              ) : (
                <li className="p-6 text-center text-zinc-500 dark:text-zinc-400">
                  No projects found. Get started by creating a new one.
                </li>
              )}
            </ul>
          </div>

      <CreateProjectModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

      <div className="mt-16">
        <h2 className="text-2xl font-semibold text-black dark:text-zinc-50 mb-8">
          API Access Tokens
        </h2>
        <TokenManager />
      </div>
    </>
  );
}
