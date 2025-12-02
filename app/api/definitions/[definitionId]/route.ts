import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

type RouteParams = {
  params: {
    definitionId: string;
  };
};

// PUT handler for updating an existing definition
export async function PUT(request: Request, { params }: RouteParams) {
  const { definitionId } = await params;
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
    .update({
      name,
      definition: definition || {},
      updated_at: new Date().toISOString(),
    })
    .eq('id', definitionId)
    .select()
    .single();

  if (error) {
    console.error(`Error updating definition ${definitionId}:`, error.message);
    if (error.code === 'PGRST116') { // Row not found
        return NextResponse.json({ error: 'Definition not found' }, { status: 404 });
    }
    if (error.code === '23505') { // Unique constraint violation
        return NextResponse.json({ error: `A definition with the name "${name}" already exists in this project.` }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}


// DELETE handler for deleting a definition
export async function DELETE(request: Request, { params }: RouteParams) {
    const { definitionId } = await params;

    const { error, count } = await supabase
        .from('swagger_definitions')
        .delete({ count: 'exact' })
        .eq('id', definitionId);

    if (error) {
        console.error(`Error deleting definition ${definitionId}:`, error.message);
        return NextResponse.json({ error: 'Failed to delete definition' }, { status: 500 });
    }

    if (count === 0) {
        return NextResponse.json({ error: 'Definition not found' }, { status: 404 });
    }

    return new NextResponse(null, { status: 204 });
}
