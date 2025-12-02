import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const updateSwaggerProjectSchema = {
  type: 'object',
  properties: {
    projectId: {
      type: 'string',
      description: '需要更新的 Swagger 项目 ID',
    },
    name: {
      type: 'string',
      description: '新的项目名称',
    },
    description: {
      type: 'string',
      description: '新的项目描述',
    },
    openapi_version: {
      type: 'string',
      description: '新的 OpenAPI 版本',
    },
  },
  required: ['projectId'],
};

export async function updateSwaggerProject(parameters: { projectId: string, name?: string, description?: string, openapi_version?: string, user_id: string }) {
  const { projectId, name, description, openapi_version, user_id } = parameters;

  if (!user_id) {
    return NextResponse.json({ error: "Unauthorized: User ID is required." }, { status: 401 });
  }

  if (!projectId) {
    return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });
  }

  // At least one field must be provided to update
  if (!name && description === undefined && !openapi_version) {
    return NextResponse.json({ 
      error: 'At least one field (name, description, or openapi_version) must be provided to update' 
    }, { status: 400 });
  }

  const updateData: any = {
    updated_at: new Date().toISOString(),
  };

  if (name) updateData.name = name;
  if (description !== undefined) updateData.description = description;
  if (openapi_version) updateData.openapi_version = openapi_version;

  const { data, error } = await supabase
    .from('swagger_projects')
    .update(updateData)
    .eq('id', projectId)
    .eq('user_id', user_id) // Ensure the user owns this project
    .select()
    .single();

  if (error) {
    console.error(`Error updating project ${projectId}:`, error.message);
    if (error.code === 'PGRST116') { // Row not found
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}