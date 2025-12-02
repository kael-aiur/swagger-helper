import { NextResponse } from 'next/server';
import { generateOpenApiDocument } from '../utils/generateOpenApiDocument';
import { verifyProjectOwnership } from './auth';

export async function generateOpenApiDocumentTool(parameters: { projectId: string, user_id: string }) {
  const { projectId, user_id } = parameters;

  if (!user_id) {
    return NextResponse.json({ error: "Unauthorized: User ID is required." }, { status: 401 });
  }

  if (!projectId) {
    return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });
  }

  // Verify ownership of the project
  const hasOwnership = await verifyProjectOwnership(projectId, user_id);
  if (!hasOwnership) {
    // Return 404 to avoid leaking information that the project exists
    return NextResponse.json({ error: 'Project not found or you do not have permission.' }, { status: 404 });
  }

  try {
    const openApiDocument = await generateOpenApiDocument(projectId, user_id); // Pass user_id to the utility function
    return NextResponse.json(openApiDocument);
  } catch (error: any) {
    console.error(`Error generating OpenAPI document for project ${projectId}:`, error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}