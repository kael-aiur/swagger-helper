import { NextResponse } from 'next/server';

// List of available MCP tools
const mcpTools = [
  {
    name: "createSwaggerProject",
    description: "Create a new Swagger project",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "The name of the project" },
        description: { type: "string", description: "A description of the project" },
        openapi_version: { type: "string", description: "The OpenAPI version (defaults to '3.0.0')" }
      },
      required: ["name"],
      additionalProperties: false
    }
  },
  {
    name: "getSwaggerProject",
    description: "Retrieve a specific Swagger project by ID",
    inputSchema: {
      type: "object",
      properties: {
        projectId: { type: "string", description: "The ID of the project to retrieve" }
      },
      required: ["projectId"],
      additionalProperties: false
    }
  },
  {
    name: "updateSwaggerProject",
    description: "Update an existing Swagger project",
    inputSchema: {
      type: "object",
      properties: {
        projectId: { type: "string", description: "The ID of the project to update" },
        name: { type: "string", description: "The new name of the project" },
        description: { type: "string", description: "The new description of the project" },
        openapi_version: { type: "string", description: "The new OpenAPI version" }
      },
      required: ["projectId"],
      additionalProperties: false
    }
  },
  {
    name: "deleteSwaggerProject",
    description: "Delete a Swagger project and all associated paths and definitions",
    inputSchema: {
      type: "object",
      properties: {
        projectId: { type: "string", description: "The ID of the project to delete" }
      },
      required: ["projectId"],
      additionalProperties: false
    }
  },
  {
    name: "listSwaggerProjects",
    description: "List all Swagger projects",
    inputSchema: {
      type: "object",
      properties: {
        limit: { type: "number", description: "Maximum number of projects to return" },
        offset: { type: "number", description: "Number of projects to skip (for pagination)" }
      },
      required: [],
      additionalProperties: false
    }
  },
  {
    name: "createSwaggerPath",
    description: "Create a new path in a Swagger project",
    inputSchema: {
      type: "object",
      properties: {
        projectId: { type: "string", description: "The ID of the project to add the path to" },
        path_string: { type: "string", description: "The path string (e.g., '/users/{id}')" },
        http_method: { type: "string", description: "The HTTP method (GET, POST, PUT, DELETE, etc.)" },
        definition: { type: "object", description: "The path definition in OpenAPI format" }
      },
      required: ["projectId", "path_string", "http_method"],
      additionalProperties: false
    }
  },
  {
    name: "getSwaggerPath",
    description: "Retrieve a specific path by ID",
    inputSchema: {
      type: "object",
      properties: {
        pathId: { type: "string", description: "The ID of the path to retrieve" }
      },
      required: ["pathId"],
      additionalProperties: false
    }
  },
  {
    name: "updateSwaggerPath",
    description: "Update an existing path",
    inputSchema: {
      type: "object",
      properties: {
        pathId: { type: "string", description: "The ID of the path to update" },
        path_string: { type: "string", description: "The new path string" },
        http_method: { type: "string", description: "The new HTTP method" },
        definition: { type: "object", description: "The new path definition" }
      },
      required: ["pathId"],
      additionalProperties: false
    }
  },
  {
    name: "deleteSwaggerPath",
    description: "Delete a path from a project",
    inputSchema: {
      type: "object",
      properties: {
        pathId: { type: "string", description: "The ID of the path to delete" }
      },
      required: ["pathId"],
      additionalProperties: false
    }
  },
  {
    name: "createSwaggerDefinition",
    description: "Create a new definition/schema in a Swagger project",
    inputSchema: {
      type: "object",
      properties: {
        projectId: { type: "string", description: "The ID of the project to add the definition to" },
        name: { type: "string", description: "The name of the definition" },
        definition: { type: "object", description: "The schema definition in OpenAPI format" }
      },
      required: ["projectId", "name"],
      additionalProperties: false
    }
  },
  {
    name: "getSwaggerDefinition",
    description: "Retrieve a specific definition by ID",
    inputSchema: {
      type: "object",
      properties: {
        definitionId: { type: "string", description: "The ID of the definition to retrieve" }
      },
      required: ["definitionId"],
      additionalProperties: false
    }
  },
  {
    name: "updateSwaggerDefinition",
    description: "Update an existing definition",
    inputSchema: {
      type: "object",
      properties: {
        definitionId: { type: "string", description: "The ID of the definition to update" },
        name: { type: "string", description: "The new name of the definition" },
        definition: { type: "object", description: "The new schema definition" }
      },
      required: ["definitionId"],
      additionalProperties: false
    }
  },
  {
    name: "deleteSwaggerDefinition",
    description: "Delete a definition from a project",
    inputSchema: {
      type: "object",
      properties: {
        definitionId: { type: "string", description: "The ID of the definition to delete" }
      },
      required: ["definitionId"],
      additionalProperties: false
    }
  },
  {
    name: "generateOpenApiDocument",
    description: "Generate a complete OpenAPI JSON document for a project",
    inputSchema: {
      type: "object",
      properties: {
        projectId: { type: "string", description: "The ID of the project to generate the document for" }
      },
      required: ["projectId"],
      additionalProperties: false
    }
  }
];

export async function GET() {
  return NextResponse.json(mcpTools);
}