import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { verifyProjectOwnership } from './auth';

export const getSwaggerPathSchema = {
  type: 'object',
  properties: {
    pathId: {
      type: 'string',
      description: 'The ID of the path to retrieve.',
    },
  },
  required: ['pathId'],
};

export async function getSwaggerPath(parameters: { pathId: string, user_id: string }) {
  const { pathId, user_id } = parameters;

  if (!user_id) {
    return NextResponse.json({ error: "Unauthorized: User ID is required." }, { status: 401 });
  }

  if (!pathId) {
    return NextResponse.json({ error: 'Path ID is required' }, { status: 400 });
  }

  // ... (UUID validation remains the same)

  const { data, error } = await supabase
    .from('swagger_paths')
    .select('*')
    .eq('id', pathId)
    .single();

  if (error) {
    console.error(`Error fetching path ${pathId}:`, error.message);
    if (error.code === 'PGRST116') { // Row not found
      return NextResponse.json({ error: 'Path not found' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // After finding the path, verify the user owns the parent project
  const hasOwnership = await verifyProjectOwnership(data.project_id, user_id);
  if (!hasOwnership) {
    // Return 404 to avoid leaking information that the path exists
    return NextResponse.json({ error: 'Path not found' }, { status: 404 });
  }

  return NextResponse.json(data);
}