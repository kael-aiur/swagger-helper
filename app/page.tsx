import { createClient } from '@/utils/supabase/server';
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

async function getProjects(supabase: any): Promise<Project[]> {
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
  const supabase = await createClient();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black font-sans">
        <main className="w-full max-w-4xl mx-auto py-16 px-4 text-center">
          <h1 className="text-2xl font-bold">Welcome to Swagger Helper</h1>
          <p className="mt-4">Please log in to manage your API projects.</p>
        </main>
      </div>
    );
  }

  const projects = await getProjects(supabase);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black font-sans">
      <main className="w-full max-w-4xl mx-auto py-16 px-4">
        <ProjectClientPage initialProjects={projects} />
      </main>
    </div>
  );
}
