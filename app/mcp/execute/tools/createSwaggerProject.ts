import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const createSwaggerProjectSchema = {
  type: 'object',
  properties: {
    name: {
      type: 'string',
      description: '项目名称',
    },
    description: {
      type: 'string',
      description: '项目描述',
    },
    openapi_version: {
      type: 'string',
      description: 'OpenAPI 版本',
      default: '3.0.0',
    },
  },
  required: ['name'],
};

export async function createSwaggerProject(parameters: { name: string, description?: string, openapi_version?: string, user_id: string }) {
  const { name, description, openapi_version, user_id } = parameters;

  if (!user_id) {
    return NextResponse.json({ error: "Unauthorized: User ID is required." }, { status: 401 });
  }

  if (!name) {
    return NextResponse.json({ error: 'Project name is required' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('swagger_projects')
    .insert([
      {
        name,
        description,
        openapi_version: openapi_version || '3.0.0', // Default to 3.0.0 if not provided
        user_id, // Add the user_id to the insert payload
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