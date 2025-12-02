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
  
  const { name, definition } = body;

  if (!name || name.trim() === '') {
    return NextResponse.json(
      { error: 'Field "name" is required and cannot be empty.' },
      { status: 400 }
    );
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
