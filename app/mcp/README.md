# MCP (Model Context Protocol) Tools for Swagger Helper

This document describes the MCP tools available for managing Swagger projects through the Swagger Helper application.

## Base Endpoint

All MCP tools are accessed through the `/mcp/execute` endpoint via POST requests.

## Authentication

The MCP tools use the same authentication as the standard API - they connect directly to the Supabase database using the configured environment variables. No additional authentication is required if your requests come from the same application context.

## Available Endpoints

### Main Execute Endpoint
The main endpoint for executing tools is `/mcp/execute` (POST).

### Tools

#### 1. createSwaggerProject

Creates a new Swagger project.

**Parameters:**
- `name` (string, required): The name of the project
- `description` (string, optional): A description of the project
- `openapi_version` (string, optional): The OpenAPI version (defaults to '3.0.0')

**Example Request:**
```json
{
  "name": "createSwaggerProject",
  "parameters": {
    "name": "My API",
    "description": "Documentation for my API",
    "openapi_version": "3.0.0"
  }
}
```

#### 2. getSwaggerProject

Retrieves a specific Swagger project by ID.

**Parameters:**
- `projectId` (string, required): The ID of the project to retrieve

#### 3. updateSwaggerProject

Updates an existing Swagger project.

**Parameters:**
- `projectId` (string, required): The ID of the project to update
- `name` (string, optional): The new name of the project
- `description` (string, optional): The new description of the project
- `openapi_version` (string, optional): The new OpenAPI version

At least one of the optional parameters must be provided.

#### 4. deleteSwaggerProject

Deletes a Swagger project and all associated paths and definitions.

**Parameters:**
- `projectId` (string, required): The ID of the project to delete

#### 5. listSwaggerProjects

Lists all Swagger projects.

**Parameters:**
- `limit` (number, optional): Maximum number of projects to return
- `offset` (number, optional): Number of projects to skip (for pagination)

#### 6. createSwaggerPath

Creates a new path in a Swagger project.

**Parameters:**
- `projectId` (string, required): The ID of the project to add the path to
- `path_string` (string, required): The path string (e.g., "/users/{id}")
- `http_method` (string, required): The HTTP method (GET, POST, PUT, DELETE, etc.)
- `definition` (object, optional): The path definition in OpenAPI format

#### 7. getSwaggerPath

Retrieves a specific path by ID.

**Parameters:**
- `pathId` (string, required): The ID of the path to retrieve

#### 8. updateSwaggerPath

Updates an existing path.

**Parameters:**
- `pathId` (string, required): The ID of the path to update
- `path_string` (string, optional): The new path string
- `http_method` (string, optional): The new HTTP method
- `definition` (object, optional): The new path definition

At least one of the optional parameters must be provided.

#### 9. deleteSwaggerPath

Deletes a path from a project.

**Parameters:**
- `pathId` (string, required): The ID of the path to delete

#### 10. createSwaggerDefinition

Creates a new definition/schema in a Swagger project.

**Parameters:**
- `projectId` (string, required): The ID of the project to add the definition to
- `name` (string, required): The name of the definition
- `definition` (object, optional): The schema definition in OpenAPI format

#### 11. getSwaggerDefinition

Retrieves a specific definition by ID.

**Parameters:**
- `definitionId` (string, required): The ID of the definition to retrieve

#### 12. updateSwaggerDefinition

Updates an existing definition.

**Parameters:**
- `definitionId` (string, required): The ID of the definition to update
- `name` (string, optional): The new name of the definition
- `definition` (object, optional): The new schema definition

At least one of the optional parameters must be provided.

#### 13. deleteSwaggerDefinition

Deletes a definition from a project.

**Parameters:**
- `definitionId` (string, required): The ID of the definition to delete

#### 14. generateOpenApiDocument

Generates a complete OpenAPI JSON document for a project.

**Parameters:**
- `projectId` (string, required): The ID of the project to generate the document for

### Standard MCP Endpoints

#### list-tools
The `/mcp/list-tools` endpoint (GET) returns information about all available tools. This endpoint follows the standard MCP specification for listing tools.

Alternatively, the `list-tools` tool can be called via the execute endpoint with the tool name `list-tools`. When called this way, it returns an array of available tool names.

## Making Requests

To execute an MCP tool, make a POST request to `/mcp/execute` with a JSON body containing the tool name and parameters:

```json
{
  "name": "createSwaggerProject",
  "parameters": {
    "name": "My API",
    "description": "Documentation for my API"
  }
}
```

Alternative field names for the tool name are also supported: `toolName`, `tool_name`, `functionName`, `function_name`.

The response will contain either the result of the operation or an error message.