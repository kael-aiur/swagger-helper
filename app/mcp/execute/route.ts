import { NextResponse, NextRequest } from 'next/server';
import { getUserIdFromToken } from '../auth'; // Import the new auth helper
import { tools } from './tools';
import { createSwaggerProject } from './tools/createSwaggerProject';
// ... (keep all other tool imports)
import { generateOpenApiDocumentTool } from './tools/generateOpenApiDocument';

export const dynamic = 'force-dynamic'; // Ensure this route is never cached

// ... (keep toolDescriptions constant)

export async function OPTIONS() {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
  return new NextResponse(null, { status: 204, headers });
}

export async function POST(request: NextRequest) {
  console.log('MCP Request Headers:', JSON.stringify(Object.fromEntries(request.headers.entries()), null, 2));

  let body;
  try {
    body = await request.json();
  } catch (e) {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  console.log("Request body:", body);

  if (body.jsonrpc === '2.0') {
    const method = body.method;
    const params = body.params || {};

    // Public, unauthenticated methods
    if (method === 'mcp/tools/list' || method === 'tools/list' || method === 'mcp:list-tools') {
        const toolMap = Object.entries(tools).reduce((acc: Record<string, any>, [toolName, module]) => {
            const schemaName = `${toolName}Schema`;
            const inputSchema = (module as any)[schemaName];
            if (inputSchema) {
                acc[toolName] = { name: toolName, description: "A tool", inputSchema: inputSchema };
            }
            return acc;
        }, {});

        const toolList = Object.values(toolMap);
        const responsePayload = {
            jsonrpc: '2.0',
            id: body.id,
            result: {
                tools: toolList,
                serverInfo: {
                    name: 'Swagger Helper MCP',
                    version: '1.0.0',
                },
                capabilities: {
                    tools: toolMap,
                },
            },
        };

        return new NextResponse(JSON.stringify(responsePayload), { 
            status: 200, 
            headers: { 'Content-Type': 'application/json' }
        });
    }

    if (method === 'initialize') {
        const toolMap = Object.entries(tools).reduce((acc: Record<string, any>, [toolName, module]) => {
            const schemaName = `${toolName}Schema`;
            const inputSchema = (module as any)[schemaName];
            if (inputSchema) {
                acc[toolName] = { name: toolName, description: "A tool", inputSchema: inputSchema };
            }
            return acc;
        }, {});

        const responsePayload = {
            jsonrpc: '2.0',
            id: body.id,
            result: {
                serverInfo: {
                    name: 'Swagger Helper MCP',
                    version: '1.0.0',
                },
                capabilities: {
                    tools: toolMap,
                },
                protocolVersion: "2024-11-05"
            },
        };

        return new NextResponse(JSON.stringify(responsePayload), { 
            status: 200, 
            headers: { 'Content-Type': 'application/json' }
        });
    }

    // Authenticated methods
    if (method === 'notifications/initialized') {
        return new NextResponse(JSON.stringify({ result: {}, id: body.id, jsonrpc: '2.0' }), { 
            status: 200, 
            headers: { 'Content-Type': 'application/json' }
        });
    }

    const userId = await getUserIdFromToken(request);
    if (!userId) {
      return new NextResponse(
        JSON.stringify({
          error: { code: -32000, message: 'Unauthorized' },
          id: body.id,
          jsonrpc: '2.0'
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' }}
      );
    }

    if (method === 'mcp/tools/call' || method === 'tools/call') {
      const { name: toolName, arguments: toolArgs } = params;
      if (!toolName) {
          // ... (error handling for missing tool name)
          return new NextResponse(JSON.stringify({ error: { code: -32602, message: 'Tool name is required' }, id: body.id, jsonrpc: '2.0' }), { status: 200, headers: { 'Content-Type': 'application/json' }});
      }

      try {
        const authenticatedArgs = { ...toolArgs, user_id: userId };
        let result;
        switch (toolName) {
          case 'createSwaggerProject':
            result = await createSwaggerProject(authenticatedArgs);
            break;
          case 'getSwaggerProject':
            result = await getSwaggerProject(authenticatedArgs);
            break;
          // ... Add all other tool cases here, passing authenticatedArgs
          case 'updateSwaggerProject':
            result = await updateSwaggerProject(authenticatedArgs);
            break;
          case 'deleteSwaggerProject':
            result = await deleteSwaggerProject(authenticatedArgs);
            break;
          case 'listSwaggerProjects':
            result = await listSwaggerProjects(authenticatedArgs);
            break;
          case 'createSwaggerPath':
            result = await createSwaggerPath(authenticatedArgs);
            break;
          case 'getSwaggerPath':
            result = await getSwaggerPath(authenticatedArgs);
            break;
          case 'updateSwaggerPath':
            result = await updateSwaggerPath(authenticatedArgs);
            break;
          case 'deleteSwaggerPath':
            result = await deleteSwaggerPath(authenticatedArgs);
            break;
          case 'createSwaggerDefinition':
            result = await createSwaggerDefinition(authenticatedArgs);
            break;
          case 'getSwaggerDefinition':
            result = await getSwaggerDefinition(authenticatedArgs);
            break;
          case 'updateSwaggerDefinition':
            result = await updateSwaggerDefinition(authenticatedArgs);
            break;
          case 'deleteSwaggerDefinition':
            result = await deleteSwaggerDefinition(authenticatedArgs);
            break;
          case 'generateOpenApiDocument':
            result = await generateOpenApiDocumentTool(authenticatedArgs);
            break;
          default:
            return new NextResponse(JSON.stringify({ error: { code: -32601, message: `Unknown tool: ${toolName}` }, id: body.id, jsonrpc: '2.0' }), { status: 200, headers: { 'Content-Type': 'application/json' }});
        }

        const resultStatus = result.status;
        const resultJson = await result.json();

        if (resultStatus >= 400) {
            return new NextResponse(JSON.stringify({ error: { code: -32000, message: resultJson.error || 'Tool execution failed' }, id: body.id, jsonrpc: '2.0' }), { status: 200, headers: { 'Content-Type': 'application/json' }});
        }
        
        let finalResult = resultJson;
        if (toolName === 'listSwaggerProjects' && Array.isArray(resultJson)) {
            finalResult = { projects: resultJson };
        }

        return new NextResponse(JSON.stringify({ result: finalResult, id: body.id, jsonrpc: '2.0' }), { status: 200, headers: { 'Content-Type': 'application/json' }});

      } catch (error: any) {
          // ... (error handling)
          return new NextResponse(JSON.stringify({ error: { code: -32603, message: error.message || 'Internal server error' }, id: body.id, jsonrpc: '2.0' }), { status: 200, headers: { 'Content-Type': 'application/json' }});
      }
    }
     // ... (handle other non-tool methods)
  }

  // Handle legacy format with authentication
  const userId = await getUserIdFromToken(request);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let { name, parameters } = body;
  if (!name) name = body.toolName; // Simplified fallback
  if (!name) return NextResponse.json({ error: 'Tool name is required.' }, { status: 400 });

  parameters = { ...(parameters || body.args || body.arguments), user_id: userId };

  try {
    switch (name) {
      case 'list-tools':
        const toolMap = Object.entries(tools).reduce((acc: Record<string, any>, [toolName, module]) => {
            const schemaName = `${toolName}Schema`;
            const inputSchema = (module as any)[schemaName];
            if (inputSchema) {
                acc[toolName] = { name: toolName, description: "A tool", inputSchema: inputSchema };
            }
            return acc;
        }, {});
        return new NextResponse(JSON.stringify({ result: { tools: toolMap }, id: body.id, jsonrpc: '2.0'}), { status: 200, headers: { 'Content-Type': 'application/json' }});
      // ... Add all other legacy tool cases here, passing parameters
      default:
        return NextResponse.json({ error: `Unknown tool: ${name}` }, { status: 400 });
    }
  } catch (error: any) {
    // ... (error handling)
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}