import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { verifyProjectOwnership } from './auth';

export const createSwaggerPathSchema = {
  type: 'object',
  properties: {
    projectId: {
      type: 'string',
      description: 'The ID of the project to which the path belongs.',
    },
    path: {
      type: 'string',
      description: 'The path string.',
    },
    details: {
      type: 'object',
      description: 'The details of the path.',
      additionalProperties: true,
    },
  },
  required: ['projectId', 'path', 'details'],
};

export async function createSwaggerPath(parameters: { projectId: string, path_string: string, http_method: string, definition?: any, user_id: string }) {
  const { projectId, path_string, http_method, definition, user_id } = parameters;

  if (!user_id) {
    return NextResponse.json({ error: "Unauthorized: User ID is required." }, { status: 401 });
  }
  
  if (!projectId) {
    return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });
  }

  // Verify ownership of the project before creating a path
  const hasOwnership = await verifyProjectOwnership(projectId, user_id);
  if (!hasOwnership) {
    return NextResponse.json({ error: 'Project not found or you do not have permission.' }, { status: 404 });
  }

  if (!path_string || !http_method) {
    return NextResponse.json(
      { error: 'Fields path_string and http_method are required' },
      { status: 400 }
    );
  }

  // Validation: Check for uniqueness of path_string and http_method within the same project
  const { data: existingPath, error: existingPathError } = await supabase
    .from('swagger_paths')
    .select('id')
    .eq('project_id', projectId)
    .eq('path_string', path_string)
    .eq('http_method', http_method)
    .single();

  if (existingPathError && existingPathError.code !== 'PGRST116') { // PGRST116: no rows found
    return NextResponse.json({ error: existingPathError.message }, { status: 500 });
  }

  if (existingPath) {
    return NextResponse.json(
      { error: 'A path with the same string and HTTP method already exists for this project.' },
      { status: 409 }
    );
  }

  // If no conflict, proceed to insert the new path
  const { data, error } = await supabase
    .from('swagger_paths')
    .insert([
      { project_id: projectId, path_string, http_method, definition: definition || {} },
    ])
    .select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data[0]);
}