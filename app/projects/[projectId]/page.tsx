import { notFound } from 'next/navigation';
import ProjectDetailClientPage from '@/app/components/ProjectDetailClientPage';
import { createClient } from '@/utils/supabase/server';

// We keep the types here or move them to a central types file
type Project = { id: string; name: string; description: string | null; openapi_version: string; };
type Path = { id: string; path_string: string; http_method: string; definition: any; };
type Definition = { id: string; name: string; definition: any; };

async function getProjectDetails(supabase: any, projectId: string): Promise<{ project: Project; paths: Path[]; definitions: Definition[] }> {
  if (!projectId) {
    notFound();
  }

  const projectReq = supabase.from('swagger_projects').select('*').eq('id', projectId).single();
  const pathsReq = supabase.from('swagger_paths').select('*').eq('project_id', projectId).order('path_string');
  const definitionsReq = supabase.from('swagger_definitions').select('*').eq('project_id', projectId).order('name');

  const [
    { data: project, error: projectError },
    { data: paths, error: pathsError },
    { data: definitions, error: definitionsError }
  ] = await Promise.all([projectReq, pathsReq, definitionsReq]);

  if (projectError) {
    console.error(`Error fetching project ${projectId}:`, projectError.message);
    notFound();
  }

  if (pathsError) console.error(`Error fetching paths for project ${projectId}:`, pathsError.message);
  if (definitionsError) console.error(`Error fetching definitions for project ${projectId}:`, definitionsError.message);

  return {
    project,
    paths: paths || [],
    definitions: definitions || [],
  };
}

// Per the error message, `params` is being treated as a Promise. We will `await` it.
export default async function ProjectDetailPage({ params }: { params: { projectId: string } }) {
  const supabase = await createClient();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    // Even though the main page should prevent navigation here, 
    // this is a safeguard for direct access.
    notFound();
  }

  // This is an unconventional fix to address a specific environment/bundler issue.
  const resolvedParams = await params;
  const { project, paths, definitions } = await getProjectDetails(supabase, resolvedParams.projectId);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black font-sans">
      <main className="w-full max-w-6xl mx-auto py-16 px-4">
        <ProjectDetailClientPage
          project={project}
          paths={paths}
          definitions={definitions}
        />
      </main>
    </div>
  );
}
