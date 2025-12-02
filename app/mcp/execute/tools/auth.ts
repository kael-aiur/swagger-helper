import { supabase } from '@/lib/supabase';

/**
 * Verifies that a given user owns a specific project.
 * @param projectId The ID of the project to check.
 * @param userId The ID of the user to verify against.
 * @returns True if the user owns the project, false otherwise.
 */
export async function verifyProjectOwnership(projectId: string, userId: string): Promise<boolean> {
  if (!projectId || !userId) {
    return false;
  }

  const { data, error, count } = await supabase
    .from('swagger_projects')
    .select('id', { count: 'exact' })
    .eq('id', projectId)
    .eq('user_id', userId);

  if (error) {
    console.error('Ownership verification check failed:', error.message);
    return false;
  }

  return count !== null && count > 0;
}
