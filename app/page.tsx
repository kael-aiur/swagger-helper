import { supabase } from '@/lib/supabase';
import ProjectClientPage from '@/app/components/ProjectClientPage';

// Define the type for our project for type safety
type Project = {
  id: string;
  name: string;
  description: string | null;
  openapi_version: string;
  created_at: string;
};

// We ask Next.js to not cache this page to always show the latest data.
export const revalidate = 0;

async function getProjects(): Promise<Project[]> {
  const { data, error } = await supabase
    .from('swagger_projects')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching projects:', error.message);
    // Return an empty array on error, the client component will handle the "No projects" message.
    return [];
  }

  return data;
}

export default async function Home() {
  const projects = await getProjects();

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black font-sans">
      <main className="w-full max-w-4xl mx-auto py-16 px-4">
        <ProjectClientPage initialProjects={projects} />
      </main>
    </div>
  );
}
