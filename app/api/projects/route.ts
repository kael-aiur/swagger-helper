import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// Ensure the route is always dynamic and not cached
export const revalidate = 0;

export async function GET() {
  const { data, error } = await supabase
    .from('swagger_projects')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching swagger projects:', error.message);
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}

export async function POST(request: Request) {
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
        openapi_version: openapi_version || '3.0.0' // Default to 3.0.0 if not provided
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
