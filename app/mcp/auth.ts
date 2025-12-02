import { NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

/**
 * Extracts a Bearer token from the Authorization header and retrieves the associated user ID.
 * @param request The incoming NextRequest.
 * @returns The user ID if the token is valid, otherwise null.
 */
export async function getUserIdFromToken(request: NextRequest): Promise<string | null> {
  const authHeader = request.headers.get('Authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return null;
  }

  // Use the admin client to bypass RLS on the user_api_tokens table
  const { data, error } = await supabaseAdmin
    .from('user_api_tokens')
    .select('user_id')
    .eq('token', token)
    .single();

  if (error || !data) {
    if (error) console.error('Token validation error:', error.message);
    return null;
  }

  return data.user_id;
}
