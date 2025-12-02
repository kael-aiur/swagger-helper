import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const listSwaggerProjectsSchema = {
  type: 'object',
  properties: {
    limit: {
      type: 'number',
      description: '返回项目的数量限制',
    },
    offset: {
      type: 'number',
      description: '分页查询的偏移量',
    },
  },
  required: [],
};

export async function listSwaggerProjects(parameters: { limit?: number, offset?: number, user_id: string }) {
  // Optional parameters for filtering, pagination, etc.
  const { limit, offset, user_id } = parameters;

  if (!user_id) {
    return NextResponse.json({ error: "Unauthorized: User ID is required." }, { status: 401 });
  }

  let query = supabase
    .from('swagger_projects')
    .select('*')
    .eq('user_id', user_id) // Filter by the authenticated user's ID
    .order('created_at', { ascending: false });

  // Apply pagination if provided
  if (limit) {
    query = query.limit(Number(limit));
    if (offset) {
      query = query.offset(Number(offset));
    }
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching swagger projects:', error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}