import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { verifyProjectOwnership } from './auth';

export const getSwaggerDefinitionSchema = {
  type: 'object',
  properties: {
    definitionId: {
      type: 'string',
      description: 'The ID of the definition to retrieve.',
    },
  },
  required: ['definitionId'],
};

export async function getSwaggerDefinition(parameters: { definitionId: string, user_id: string }) {
  const { definitionId, user_id } = parameters;

  if (!user_id) {
    return NextResponse.json({ error: "Unauthorized: User ID is required." }, { status: 401 });
  }

  if (!definitionId) {
    return NextResponse.json({ error: 'Definition ID is required' }, { status: 400 });
  }

  // ... (UUID validation remains the same)

  const { data, error } = await supabase
    .from('swagger_definitions')
    .select('*')
    .eq('id', definitionId)
    .single();

  if (error) {
    console.error(`Error fetching definition ${definitionId}:`, error.message);
    if (error.code === 'PGRST116') { // Row not found
      return NextResponse.json({ error: 'Definition not found' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // After finding the definition, verify the user owns the parent project
  const hasOwnership = await verifyProjectOwnership(data.project_id, user_id);
  if (!hasOwnership) {
    // Return 404 to avoid leaking information that the definition exists
    return NextResponse.json({ error: 'Definition not found' }, { status: 404 });
  }

  return NextResponse.json(data);
}