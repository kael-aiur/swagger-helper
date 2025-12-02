import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

type RouteParams = {
  params: {
    pathId: string;
  };
};

// PUT handler for updating an existing path
export async function PUT(request: Request, { params }: RouteParams) {
  const { pathId } = await params;
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { path_string, http_method, definition } = body;

  if (!path_string || !http_method) {
    return NextResponse.json(
      { error: 'Fields path_string and http_method are required' },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from('swagger_paths')
    .update({
      path_string,
      http_method: http_method.toUpperCase(),
      definition: definition || {},
      updated_at: new Date().toISOString(),
    })
    .eq('id', pathId)
    .select()
    .single();

  if (error) {
    console.error(`Error updating path ${pathId}:`, error.message);
    // PostgREST error code 'PGRST116' means the row to update was not found.
    if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Path not found' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}


// DELETE handler for deleting a path
export async function DELETE(request: Request, { params }: RouteParams) {
    const { pathId } = await params;

    const { error, count } = await supabase
        .from('swagger_paths')
        .delete({ count: 'exact' })
        .eq('id', pathId);

    if (error) {
        console.error(`Error deleting path ${pathId}:`, error.message);
        return NextResponse.json({ error: 'Failed to delete path' }, { status: 500 });
    }

    if (count === 0) {
        return NextResponse.json({ error: 'Path not found' }, { status: 404 });
    }

    return new NextResponse(null, { status: 204 }); // Standard success response for DELETE
}
