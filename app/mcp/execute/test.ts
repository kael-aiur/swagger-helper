import { NextResponse } from 'next/server';
import { createSwaggerProject } from './tools/createSwaggerProject';
import { getSwaggerProject } from './tools/getSwaggerProject';
import { updateSwaggerProject } from './tools/updateSwaggerProject';
import { deleteSwaggerProject } from './tools/deleteSwaggerProject';
import { listSwaggerProjects } from './tools/listSwaggerProjects';
import { createSwaggerPath } from './tools/createSwaggerPath';
import { getSwaggerPath } from './tools/getSwaggerPath';
import { updateSwaggerPath } from './tools/updateSwaggerPath';
import { deleteSwaggerPath } from './tools/deleteSwaggerPath';
import { createSwaggerDefinition } from './tools/createSwaggerDefinition';
import { getSwaggerDefinition } from './tools/getSwaggerDefinition';
import { updateSwaggerDefinition } from './tools/updateSwaggerDefinition';
import { deleteSwaggerDefinition } from './tools/deleteSwaggerDefinition';
import { generateOpenApiDocumentTool } from './tools/generateOpenApiDocument';

// Test function to run all MCP tool tests
export async function testMcpTools() {
  console.log('Starting MCP Tools tests...');
  
  // Test data
  const testProject = {
    name: 'Test Project for MCP',
    description: 'A project created for testing MCP tools',
    openapi_version: '3.0.0'
  };
  
  const testPath = {
    path_string: '/test/{id}',
    http_method: 'GET',
    definition: {
      summary: 'Get test item by ID',
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string' }
        }
      ],
      responses: {
        '200': {
          description: 'Successful response',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  name: { type: 'string' }
                }
              }
            }
          }
        }
      }
    }
  };
  
  const testDefinition = {
    name: 'TestModel',
    definition: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        name: { type: 'string' }
      }
    }
  };

  try {
    // Test createSwaggerProject
    console.log('Testing createSwaggerProject...');
    const createProjectResult = await createSwaggerProject(testProject);
    const projectData = await createProjectResult.json();
    console.log('Create Project Result:', createProjectResult.status, projectData);
    if (createProjectResult.status !== 201) {
      throw new Error(`createSwaggerProject failed with status ${createProjectResult.status}`);
    }
    const projectId = projectData.id;
    console.log(`Created project with ID: ${projectId}`);

    // Test getSwaggerProject
    console.log('Testing getSwaggerProject...');
    const getProjectResult = await getSwaggerProject({ projectId });
    const getProjectData = await getProjectResult.json();
    console.log('Get Project Result:', getProjectResult.status, getProjectData);
    if (getProjectResult.status !== 200) {
      throw new Error(`getSwaggerProject failed with status ${getProjectResult.status}`);
    }

    // Test updateSwaggerProject
    console.log('Testing updateSwaggerProject...');
    const updateProjectResult = await updateSwaggerProject({
      projectId,
      description: 'Updated description for testing'
    });
    const updateProjectData = await updateProjectResult.json();
    console.log('Update Project Result:', updateProjectResult.status, updateProjectData);
    if (updateProjectResult.status !== 200) {
      throw new Error(`updateSwaggerProject failed with status ${updateProjectResult.status}`);
    }

    // Test createSwaggerPath
    console.log('Testing createSwaggerPath...');
    const createPathParams = { ...testPath, projectId };
    const createPathResult = await createSwaggerPath(createPathParams);
    const pathData = await createPathResult.json();
    console.log('Create Path Result:', createPathResult.status, pathData);
    if (createPathResult.status !== 201) {
      throw new Error(`createSwaggerPath failed with status ${createPathResult.status}`);
    }
    const pathId = pathData.id;
    console.log(`Created path with ID: ${pathId}`);

    // Test getSwaggerPath
    console.log('Testing getSwaggerPath...');
    const getPathResult = await getSwaggerPath({ pathId });
    const getPathData = await getPathResult.json();
    console.log('Get Path Result:', getPathResult.status, getPathData);
    if (getPathResult.status !== 200) {
      throw new Error(`getSwaggerPath failed with status ${getPathResult.status}`);
    }

    // Test updateSwaggerPath
    console.log('Testing updateSwaggerPath...');
    const updatePathResult = await updateSwaggerPath({
      pathId,
      definition: {
        ...testPath.definition,
        description: 'Updated description'
      }
    });
    const updatePathData = await updatePathResult.json();
    console.log('Update Path Result:', updatePathResult.status, updatePathData);
    if (updatePathResult.status !== 200) {
      throw new Error(`updateSwaggerPath failed with status ${updatePathResult.status}`);
    }

    // Test createSwaggerDefinition
    console.log('Testing createSwaggerDefinition...');
    const createDefinitionParams = { ...testDefinition, projectId };
    const createDefinitionResult = await createSwaggerDefinition(createDefinitionParams);
    const definitionData = await createDefinitionResult.json();
    console.log('Create Definition Result:', createDefinitionResult.status, definitionData);
    if (createDefinitionResult.status !== 201) {
      throw new Error(`createSwaggerDefinition failed with status ${createDefinitionResult.status}`);
    }
    const definitionId = definitionData.id;
    console.log(`Created definition with ID: ${definitionId}`);

    // Test getSwaggerDefinition
    console.log('Testing getSwaggerDefinition...');
    const getDefinitionResult = await getSwaggerDefinition({ definitionId });
    const getDefinitionData = await getDefinitionResult.json();
    console.log('Get Definition Result:', getDefinitionResult.status, getDefinitionData);
    if (getDefinitionResult.status !== 200) {
      throw new Error(`getSwaggerDefinition failed with status ${getDefinitionResult.status}`);
    }

    // Test updateSwaggerDefinition
    console.log('Testing updateSwaggerDefinition...');
    const updateDefinitionResult = await updateSwaggerDefinition({
      definitionId,
      definition: {
        ...testDefinition.definition,
        description: 'Updated definition'
      }
    });
    const updateDefinitionData = await updateDefinitionResult.json();
    console.log('Update Definition Result:', updateDefinitionResult.status, updateDefinitionData);
    if (updateDefinitionResult.status !== 200) {
      throw new Error(`updateSwaggerDefinition failed with status ${updateDefinitionResult.status}`);
    }

    // Test generateOpenApiDocument
    console.log('Testing generateOpenApiDocument...');
    const generateOpenApiResult = await generateOpenApiDocumentTool({ projectId });
    const openApiData = await generateOpenApiResult.json();
    console.log('Generate OpenAPI Result:', generateOpenApiResult.status);
    if (generateOpenApiResult.status !== 200) {
      throw new Error(`generateOpenApiDocument failed with status ${generateOpenApiResult.status}`);
    }
    console.log('OpenAPI Document Generated Successfully');

    // Test listSwaggerProjects
    console.log('Testing listSwaggerProjects...');
    const listProjectsResult = await listSwaggerProjects({});
    const listProjectsData = await listProjectsResult.json();
    console.log('List Projects Result:', listProjectsResult.status, `Found ${listProjectsData.length} projects`);
    if (listProjectsResult.status !== 200) {
      throw new Error(`listSwaggerProjects failed with status ${listProjectsResult.status}`);
    }

    // Test deleteSwaggerPath
    console.log('Testing deleteSwaggerPath...');
    const deletePathResult = await deleteSwaggerPath({ pathId });
    console.log('Delete Path Result:', deletePathResult.status);
    if (deletePathResult.status !== 204) {
      throw new Error(`deleteSwaggerPath failed with status ${deletePathResult.status}`);
    }

    // Test deleteSwaggerDefinition
    console.log('Testing deleteSwaggerDefinition...');
    const deleteDefinitionResult = await deleteSwaggerDefinition({ definitionId });
    console.log('Delete Definition Result:', deleteDefinitionResult.status);
    if (deleteDefinitionResult.status !== 204) {
      throw new Error(`deleteSwaggerDefinition failed with status ${deleteDefinitionResult.status}`);
    }

    // Test deleteSwaggerProject
    console.log('Testing deleteSwaggerProject...');
    const deleteProjectResult = await deleteSwaggerProject({ projectId });
    console.log('Delete Project Result:', deleteProjectResult.status);
    if (deleteProjectResult.status !== 204) {
      throw new Error(`deleteSwaggerProject failed with status ${deleteProjectResult.status}`);
    }

    console.log('All MCP Tools tests passed successfully!');
    return NextResponse.json({ message: 'All tests passed!' });
  } catch (error: any) {
    console.error('MCP Tools test failed:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}