import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { verifyProjectOwnership } from './auth';

export const updateSwaggerDefinitionSchema = {
  type: 'object',
  properties: {
    definitionId: {
      type: 'string',
      description: 'The ID of the definition to update.',
    },
    name: {
      type: 'string',
      description: 'The new name of the definition.',
    },
    definition: {
      type: 'object',
      description: 'The new definition object.',
      additionalProperties: true,
    },
  },
  required: ['definitionId'],
};

export async function updateSwaggerDefinition(parameters: { definitionId: string, name?: string, definition?: any, user_id: string }) {
  const { definitionId, name, definition, user_id } = parameters;

  if (!user_id) {
    return NextResponse.json({ error: "Unauthorized: User ID is required." }, { status: 401 });
  }

  if (!definitionId) {
    return NextResponse.json({ error: 'Definition ID is required' }, { status: 400 });
  }

  // Fetch the definition to get its project_id and verify ownership
  const { data: currentDef, error: fetchError } = await supabase
    .from('swagger_definitions')
    .select('project_id, name')
    .eq('id', definitionId)
    .single();

  if (fetchError || !currentDef) {
    if (fetchError && fetchError.code === 'PGRST116') {
      return NextResponse.json({ error: 'Definition not found' }, { status: 404 });
    }
    console.error('Error fetching original definition for update:', fetchError?.message);
    return NextResponse.json({ error: 'Failed to retrieve original definition for validation' }, { status: 500 });
  }

  // Verify ownership of the parent project
  const hasOwnership = await verifyProjectOwnership(currentDef.project_id, user_id);
  if (!hasOwnership) {
    // Return 404 to avoid leaking information that the definition exists
    return NextResponse.json({ error: 'Definition not found or you do not have permission.' }, { status: 404 });
  }

  // At least one field must be provided to update
  if (!name && definition === undefined) {
    return NextResponse.json({
      error: 'At least one field (name or definition) must be provided to update'
    }, { status: 400 });
  }

  // If name is being updated, validate uniqueness
  if (name) {
    // Check for conflicts with other definitions in the same project
    const { data: conflictingDef, error: conflictError } = await supabase
      .from('swagger_definitions')
      .select('id')
      .eq('project_id', currentDef.project_id)
      .eq('name', name)
      .neq('id', definitionId) // Exclude the current definition from the check
      .maybeSingle();

    if (conflictError) {
      return NextResponse.json({ error: 'Failed to validate definition uniqueness' }, { status: 500 });
    }

    if (conflictingDef) {
      return NextResponse.json({ error: `A definition with the name "${name}" already exists in this project.` }, { status: 409 });
    }
  }

  const updateData: any = {
    updated_at: new Date().toISOString(),
  };

  if (name) updateData.name = name;
  if (definition !== undefined) updateData.definition = definition;

  const { data, error } = await supabase
    .from('swagger_definitions')
    .update(updateData)
    .eq('id', definitionId)
    .eq('project_id', currentDef.project_id) // Ensure we only update definitions within the verified project
    .select()
    .single();

  if (error) {
    console.error(`Error updating definition ${definitionId}:`, error.message);
    // This part is now less likely to be hit for unique constraint, but kept as a fallback.
    if (error.code === 'PGRST116') {
      return NextResponse.json({ error: 'Definition not found' }, { status: 404 });
    }
    if (error.code === '23505') {
      return NextResponse.json({ error: `A definition with the name "${name}" already exists in this project.` }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}