import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { verifyProjectOwnership } from './auth';

export const deleteSwaggerDefinitionSchema = {
  type: 'object',
  properties: {
    definitionId: {
      type: 'string',
      description: 'The ID of the definition to delete.',
    },
  },
  required: ['definitionId'],
};

export async function deleteSwaggerDefinition(parameters: { definitionId: string, user_id: string }) {
  const { definitionId, user_id } = parameters;

  if (!user_id) {
    return NextResponse.json({ error: "Unauthorized: User ID is required." }, { status: 401 });
  }

  if (!definitionId) {
    return NextResponse.json({ error: 'Definition ID is required' }, { status: 400 });
  }

  // Fetch the definition to get its project_id and verify ownership
  const { data: definition, error: fetchError } = await supabase
    .from('swagger_definitions')
    .select('project_id')
    .eq('id', definitionId)
    .single();

  if (fetchError || !definition) {
    if (fetchError && fetchError.code === 'PGRST116') {
      return NextResponse.json({ error: 'Definition not found' }, { status: 404 });
    }
    console.error('Error fetching definition for deletion:', fetchError?.message);
    return NextResponse.json({ error: 'Failed to retrieve definition for validation' }, { status: 500 });
  }

  // Verify ownership of the parent project
  const hasOwnership = await verifyProjectOwnership(definition.project_id, user_id);
  if (!hasOwnership) {
    // Return 404 to avoid leaking information that the definition exists
    return NextResponse.json({ error: 'Definition not found or you do not have permission.' }, { status: 404 });
  }

  const { error, count } = await supabase
    .from('swagger_definitions')
    .delete({ count: 'exact' })
    .eq('id', definitionId)
    .eq('project_id', definition.project_id); // Ensure we only delete definitions within the verified project

  if (error) {
    console.error(`Error deleting definition ${definitionId}:`, error.message);
    if (error.code === 'PGRST116') { // Row not found (should be caught by ownership check, but good for defense)
      return NextResponse.json({ error: 'Definition not found' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (count === 0) {
    return NextResponse.json({ error: 'Definition not found or already deleted' }, { status: 404 });
  }

  return NextResponse.json({ success: true, message: 'Definition deleted successfully.' }, { status: 200 });
}