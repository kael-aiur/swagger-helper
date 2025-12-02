import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { verifyProjectOwnership } from './auth';

export const deleteSwaggerPathSchema = {
  type: 'object',
  properties: {
    pathId: {
      type: 'string',
      description: 'The ID of the path to delete.',
    },
  },
  required: ['pathId'],
};

export async function deleteSwaggerPath(parameters: { pathId: string, user_id: string }) {
  const { pathId, user_id } = parameters;

  if (!user_id) {
    return NextResponse.json({ error: "Unauthorized: User ID is required." }, { status: 401 });
  }

  if (!pathId) {
    return NextResponse.json({ error: 'Path ID is required' }, { status: 400 });
  }

  // Fetch the path to get its project_id and verify ownership
  const { data: path, error: fetchError } = await supabase
    .from('swagger_paths')
    .select('project_id')
    .eq('id', pathId)
    .single();

  if (fetchError || !path) {
    if (fetchError && fetchError.code === 'PGRST116') {
      return NextResponse.json({ error: 'Path not found' }, { status: 404 });
    }
    console.error('Error fetching path for deletion:', fetchError?.message);
    return NextResponse.json({ error: 'Failed to retrieve path for validation' }, { status: 500 });
  }

  // Verify ownership of the parent project
  const hasOwnership = await verifyProjectOwnership(path.project_id, user_id);
  if (!hasOwnership) {
    // Return 404 to avoid leaking information that the path exists
    return NextResponse.json({ error: 'Path not found or you do not have permission.' }, { status: 404 });
  }

  const { error, count } = await supabase
    .from('swagger_paths')
    .delete({ count: 'exact' })
    .eq('id', pathId)
    .eq('project_id', path.project_id); // Ensure we only delete paths within the verified project

  if (error) {
    console.error(`Error deleting path ${pathId}:`, error.message);
    if (error.code === 'PGRST116') { // Row not found (should be caught by ownership check, but good for defense)
      return NextResponse.json({ error: 'Path not found' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (count === 0) {
    return NextResponse.json({ error: 'Path not found or already deleted' }, { status: 404 });
  }

  return NextResponse.json({ success: true, message: 'Path deleted successfully.' }, { status: 200 });
}