import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { verifyProjectOwnership } from './auth';

export const updateSwaggerPathSchema = {
  type: 'object',
  properties: {
    pathId: {
      type: 'string',
      description: 'The ID of the path to update.',
    },
    path: {
      type: 'string',
      description: 'The new path string.',
    },
    details: {
      type: 'object',
      description: 'The new details of the path.',
      additionalProperties: true,
    },
  },
  required: ['pathId'],
};

export async function updateSwaggerPath(parameters: { pathId: string, path_string?: string, http_method?: string, definition?: any, user_id: string }) {
  const { pathId, path_string, http_method, definition, user_id } = parameters;

  if (!user_id) {
    return NextResponse.json({ error: "Unauthorized: User ID is required." }, { status: 401 });
  }

  if (!pathId) {
    return NextResponse.json({ error: 'Path ID is required' }, { status: 400 });
  }

  // Fetch the path to get its project_id and verify ownership
  const { data: currentPath, error: fetchError } = await supabase
    .from('swagger_paths')
    .select('project_id, path_string, http_method')
    .eq('id', pathId)
    .single();

  if (fetchError || !currentPath) {
    if (fetchError && fetchError.code === 'PGRST116') {
      return NextResponse.json({ error: 'Path not found' }, { status: 404 });
    }
    console.error('Error fetching original path for update:', fetchError?.message);
    return NextResponse.json({ error: 'Failed to retrieve original path for validation' }, { status: 500 });
  }

  // Verify ownership of the parent project
  const hasOwnership = await verifyProjectOwnership(currentPath.project_id, user_id);
  if (!hasOwnership) {
    // Return 404 to avoid leaking information that the path exists
    return NextResponse.json({ error: 'Path not found or you do not have permission.' }, { status: 404 });
  }

  // At least one field must be provided to update
  if (!path_string && !http_method && definition === undefined) {
    return NextResponse.json({
      error: 'At least one field (path_string, http_method, or definition) must be provided to update'
    }, { status: 400 });
  }

  // If path_string or http_method are being updated, we need to validate uniqueness
  if (path_string || http_method) {
    // Check for conflicts with other paths in the same project
    const newPathString = path_string || currentPath.path_string;
    const newHttpMethod = (http_method || currentPath.http_method).toUpperCase();

    const { data: conflictingPath, error: conflictError } = await supabase
      .from('swagger_paths')
      .select('id')
      .eq('project_id', currentPath.project_id)
      .eq('path_string', newPathString)
      .eq('http_method', newHttpMethod)
      .neq('id', pathId) // Exclude the current path from the check
      .maybeSingle();

    if (conflictError) {
      return NextResponse.json({ error: 'Failed to validate path uniqueness' }, { status: 500 });
    }

    if (conflictingPath) {
      return NextResponse.json({ error: 'A path with the same method and path string already exists in this project.' }, { status: 409 });
    }
  }

  const updateData: any = {
    updated_at: new Date().toISOString(),
  };

  if (path_string) updateData.path_string = path_string;
  if (http_method) updateData.http_method = http_method.toUpperCase();
  if (definition !== undefined) updateData.definition = definition;

  const { data, error } = await supabase
    .from('swagger_paths')
    .update(updateData)
    .eq('id', pathId)
    .eq('project_id', currentPath.project_id) // Ensure we only update paths within the verified project
    .select()
    .single();

  if (error) {
    console.error(`Error updating path ${pathId}:`, error.message);
    if (error.code === 'PGRST116') { // Row not found (should be caught by ownership check, but good for defense)
      return NextResponse.json({ error: 'Path not found' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}