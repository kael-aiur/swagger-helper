import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const deleteSwaggerProjectSchema = {
  type: 'object',
  properties: {
    projectId: {
      type: 'string',
      description: '需要删除的 Swagger 项目 ID',
    },
  },
  required: ['projectId'],
};

export async function deleteSwaggerProject(parameters: { projectId: string, user_id: string }) {
  const { projectId, user_id } = parameters;

  if (!user_id) {
    return NextResponse.json({ error: "Unauthorized: User ID is required." }, { status: 401 });
  }

  if (!projectId) {
    return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });
  }

  // STEP 1: Verify ownership before proceeding
  const { data: project, error: ownerError } = await supabase
    .from('swagger_projects')
    .select('id')
    .eq('id', projectId)
    .eq('user_id', user_id)
    .single();

  if (ownerError || !project) {
    if (ownerError && ownerError.code !== 'PGRST116') { // Ignore 'not found' errors, handle them as 404
      console.error('Ownership check failed:', ownerError.message);
    }
    return NextResponse.json({ error: 'Project not found or you do not have permission.' }, { status: 404 });
  }
  
  // STEP 2: Ownership confirmed, now delete related items
  const pathsDelete = supabase
    .from('swagger_paths')
    .delete()
    .eq('project_id', projectId);
  
  const definitionsDelete = supabase
    .from('swagger_definitions')
    .delete()
    .eq('project_id', projectId);

  // Execute deletes in parallel
  const [pathsResult, definitionsResult] = await Promise.all([
    pathsDelete,
    definitionsDelete
  ]);

  // Check for errors in deleting paths and definitions
  if (pathsResult.error) {
    console.error(`Error deleting paths for project ${projectId}:`, pathsResult.error.message);
    return NextResponse.json({ error: 'Failed to delete associated paths' }, { status: 500 });
  }

  if (definitionsResult.error) {
    console.error(`Error deleting definitions for project ${projectId}:`, definitionsResult.error.message);
    return NextResponse.json({ error: 'Failed to delete associated definitions' }, { status: 500 });
  }

  // STEP 3: Now delete the project itself, with a redundant user_id check
  const { error, count } = await supabase
    .from('swagger_projects')
    .delete({ count: 'exact' })
    .eq('id', projectId)
    .eq('user_id', user_id);

  if (error) {
    console.error(`Error deleting project ${projectId}:`, error.message);
    return NextResponse.json({ error: 'Failed to delete project' }, { status: 500 });
  }

  // The count check might be redundant due to the ownership check, but we'll keep it.
  if (count === 0) {
    return NextResponse.json({ error: 'Project not found or already deleted' }, { status: 404 });
  }

  return NextResponse.json({ success: true, message: 'Project and all associated paths and definitions deleted successfully.' }, { status: 200 });
}