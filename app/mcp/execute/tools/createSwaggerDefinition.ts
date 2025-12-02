import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { verifyProjectOwnership } from './auth';

export const createSwaggerDefinitionSchema = {
  type: 'object',
  properties: {
    projectId: {
      type: 'string',
      description: 'The ID of the project to which the definition belongs.',
    },
    name: {
      type: 'string',
      description: 'The name of the definition.',
    },
    definition: {
      type: 'object',
      description: 'The definition object.',
      additionalProperties: true,
    },
  },
  required: ['projectId', 'name'],
};

export async function createSwaggerDefinition(parameters: { projectId: string, name: string, definition?: any, user_id: string }) {
  const { projectId, name, definition, user_id } = parameters;

  if (!user_id) {
    return NextResponse.json({ error: "Unauthorized: User ID is required." }, { status: 401 });
  }

  if (!projectId) {
    return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });
  }

  // Verify ownership of the project before creating a definition
  const hasOwnership = await verifyProjectOwnership(projectId, user_id);
  if (!hasOwnership) {
    return NextResponse.json({ error: 'Project not found or you do not have permission.' }, { status: 404 });
  }

  if (!name || name.trim() === '') {
    return NextResponse.json(
      { error: 'Field "name" is required and cannot be empty.' },
      { status: 400 }
    );
  }

  // Validation: Check for uniqueness of the definition name within the same project
  const { data: existingDefinition, error: existingDefError } = await supabase
    .from('swagger_definitions')
    .select('id')
    .eq('project_id', projectId)
    .eq('name', name)
    .maybeSingle();

  if (existingDefError) {
    console.error('Error checking for existing definition:', existingDefError.message);
    return NextResponse.json({ error: 'Failed to validate definition uniqueness.' }, { status: 500 });
  }

  if (existingDefinition) {
    return NextResponse.json({ error: `A definition with the name "${name}" already exists in this project.` }, { status: 409 });
  }

  const { data, error } = await supabase
    .from('swagger_definitions')
    .insert([
      {
        project_id: projectId,
        name,
        definition: definition || {}, // Default to an empty JSON object
      },
    ])
    .select()
    .single();

  if (error) {
    console.error(`Error creating definition for project ${projectId}:`, error.message);

    // Foreign key violation (project_id does not exist)
    if (error.code === '23503') {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }
    // Unique constraint violation (if we add one for name per project)
    if (error.code === '23505') {
      return NextResponse.json({ error: `A definition with the name "${name}" already exists in this project.` }, { status: 409 });
    }

    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}