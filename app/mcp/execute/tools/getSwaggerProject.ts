import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const getSwaggerProjectSchema = {
  type: 'object',
  properties: {
    projectId: {
      type: 'string',
      description: '需要获取的 Swagger 项目 ID',
    },
  },
  required: ['projectId'],
};

export async function getSwaggerProject(parameters: { projectId: string, user_id: string }) {
  const { projectId, user_id } = parameters;

  if (!user_id) {
    return NextResponse.json({ error: "Unauthorized: User ID is required." }, { status: 401 });
  }

  if (!projectId) {
    return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });
  }

  // Fetch project and its paths in parallel
  const projectReq = supabase
    .from('swagger_projects')
    .select('*')
    .eq('id', projectId)
    .eq('user_id', user_id) // Ensure the user owns this project
    .single();
  
  const pathsReq = supabase
    .from('swagger_paths')
    .select('*')
    .eq('project_id', projectId);

  const [
    { data: project, error: projectError },
    { data: paths, error: pathsError }
  ] = await Promise.all([projectReq, pathsReq]);

  if (projectError) {
    console.error(`Error fetching project ${projectId}:`, projectError.message);
    if (projectError.code === 'PGRST116') { // Row not found
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }
    return NextResponse.json({ error: projectError.message }, { status: 500 });
  }

  if (pathsError) {
    // Log the error but still return the project data
    console.error(`Error fetching paths for project ${projectId}:`, pathsError.message);
  }

  // Combine project data with its paths
  const responseData = {
    ...project,
    paths: paths || [],
  };

  return NextResponse.json(responseData);
}