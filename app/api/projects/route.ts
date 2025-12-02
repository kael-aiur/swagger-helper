import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

// Ensure the route is always dynamic and not cached
export const revalidate = 0;

export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('swagger_projects')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching swagger projects:', error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { name, description, openapi_version } = await request.json();

  if (!name) {
    return NextResponse.json({ error: 'Project name is required' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('swagger_projects')
    .insert([
      { 
        name, 
        description, 
        openapi_version: openapi_version || '3.0.0',
        user_id: user.id, // Associate the project with the current user
      }
    ])
    .select()
    .single();

  if (error) {
    console.error('Error creating project:', error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
