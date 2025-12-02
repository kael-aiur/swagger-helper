import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(
  request: Request,
  { params }: { params: { projectId: string } }
) {
  const { projectId } = await params;
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
  
  const { path_string, http_method, definition } = body;

  // Basic validation
  if (!path_string || !http_method) {
    return NextResponse.json(
      { error: 'Fields path_string and http_method are required' },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from('swagger_paths')
    .insert([
      {
        project_id: projectId,
        path_string,
        http_method: http_method.toUpperCase(),
        definition: definition || {}, // Default to an empty JSON object if not provided
      },
    ])
    .select()
    .single();

  if (error) {
    console.error(`Error creating path for project ${projectId}:`, error.message);
    // Handle specific error for foreign key violation (project not found)
    if (error.code === '23503') {
        return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
