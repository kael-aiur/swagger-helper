import { NextResponse, NextRequest } from 'next/server';
import { testMcpTools } from './test';
import { getUserIdFromToken } from '../auth'; // Import the new auth helper

export const dynamic = 'force-dynamic'; // Ensure this route is never cached

export async function GET(request: NextRequest) {
  const userId = await getUserIdFromToken(request);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Run the tests
    return await testMcpTools(userId); // Pass the userId to the test function
  } catch (error: any) {
    console.error('Error running MCP tools tests:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}