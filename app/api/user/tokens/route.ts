import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import crypto from 'crypto';

// Ensure the route is always dynamic and not cached
export const revalidate = 0;

// GET: Fetch all tokens for the current user
export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: tokens, error } = await supabase
    .from('user_api_tokens')
    .select('id, name, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching API tokens:', error.message);
    return NextResponse.json({ error: 'Failed to fetch tokens' }, { status: 500 });
  }

  return NextResponse.json(tokens);
}

// POST: Create a new token for the current user
export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { name } = await request.json();
  if (!name) {
    return NextResponse.json({ error: 'Token name is required' }, { status: 400 });
  }

  // Generate a secure, random token
  const token = crypto.randomBytes(32).toString('hex');

  const { data: newToken, error } = await supabase
    .from('user_api_tokens')
    .insert({
      user_id: user.id,
      name,
      token,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating API token:', error.message);
    return NextResponse.json({ error: 'Failed to create token' }, { status: 500 });
  }

  // Return the full new token object, including the plain text token
  // This is the only time the user will see it.
  return NextResponse.json(newToken, { status: 201 });
}

// DELETE: Delete a token by its ID
export async function DELETE(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const tokenId = searchParams.get('id');

  if (!tokenId) {
    return NextResponse.json({ error: 'Token ID is required' }, { status: 400 });
  }

  // The RLS policy will ensure the user can only delete their own token,
  // but we add the user_id condition here as an extra layer of security.
  const { error } = await supabase
    .from('user_api_tokens')
    .delete()
    .eq('id', tokenId)
    .eq('user_id', user.id);

  if (error) {
    console.error('Error deleting API token:', error.message);
    return NextResponse.json({ error: 'Failed to delete token' }, { status: 500 });
  }

  return NextResponse.json({ message: 'Token deleted successfully' }, { status: 200 });
}
