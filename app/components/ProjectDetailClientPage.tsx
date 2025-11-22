'use client';

import { useState } from 'react';
import PathManager from '@/app/components/PathManager';
import DefinitionManager from '@/app/components/DefinitionManager';
import Link from 'next/link';

// Re-using types from the server component
type Project = { id: string; name: string; description: string | null; openapi_version: string; };
type Path = { id: string; path_string: string; http_method: string; definition: any; };
type Definition = { id: string; name: string; definition: any; };

type PageProps = {
  project: Project;
  paths: Path[];
  definitions: Definition[];
};

type Tab = 'paths' | 'definitions';

export default function ProjectDetailClientPage({ project, paths, definitions }: PageProps) {
  const [activeTab, setActiveTab] = useState<Tab>('paths');

  const tabStyle = "whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm";
  const activeTabStyle = "text-blue-600 dark:text-blue-400 border-blue-500";
  const inactiveTabStyle = "text-zinc-500 hover:text-zinc-700 hover:border-zinc-300 dark:text-zinc-400 dark:hover:text-zinc-200 dark:hover:border-zinc-500";

  return (
    <>
      {/* Header */}
      <div className="mb-8">
        <Link href="/" className="text-sm text-blue-500 hover:underline mb-2 block">&larr; Back to Projects</Link>
        <h1 className="text-3xl font-semibold text-black dark:text-zinc-50">{project.name}</h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-400 mt-1">{project.description || 'No description available.'}</p>
        <div className="mt-2 text-xs text-zinc-500">
          OpenAPI Version: <span className="font-mono bg-zinc-100 dark:bg-zinc-800 px-1 py-0.5 rounded">{project.openapi_version}</span>
        </div>
      </div>
      
      {/* Tab Controls */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 mb-6">
        <nav className="-mb-px flex space-x-6">
          <button onClick={() => setActiveTab('paths')} className={`${tabStyle} ${activeTab === 'paths' ? activeTabStyle : inactiveTabStyle}`}>
            Paths ({paths.length})
          </button>
          <button onClick={() => setActiveTab('definitions')} className={`${tabStyle} ${activeTab === 'definitions' ? activeTabStyle : inactiveTabStyle}`}>
            Definitions ({definitions.length})
          </button>
        </nav>
      </div>

      {/* Content Section */}
      {activeTab === 'paths' && <PathManager initialPaths={paths} projectId={project.id} />}
      {activeTab === 'definitions' && <DefinitionManager initialDefinitions={definitions} projectId={project.id} />}
    </>
  );
}
