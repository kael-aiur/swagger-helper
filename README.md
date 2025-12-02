# Swagger Helper

Swagger Helper is a web-based application designed to manage Swagger/OpenAPI documents in a structured, database-driven way. Instead of dealing with large, monolithic YAML or JSON files, this tool treats Swagger projects, paths, and definitions as individual, manageable objects with full CRUD (Create, Read, Update, Delete) capabilities.

The core goal is to provide a user-friendly interface for API lifecycle management and to dynamically generate a standard, compliant OpenAPI JSON document on demand.

## Core Features

-   **Project Management**: Create and manage multiple distinct Swagger/OpenAPI projects.
-   **Path Management**: Full CRUD functionality for API paths (endpoints) within each project.
-   **Definition Management**: Full CRUD functionality for data models (definitions/schemas) within each project.
-   **Dynamic JSON Generation**: A dedicated API endpoint to dynamically generate and serve a complete OpenAPI 3.0 JSON document from the structured data.
-   **Modern UI**: A clean, intuitive, and responsive user interface built with Next.js and Tailwind CSS.

## Tech Stack

-   **Framework**: [Next.js](https://nextjs.org/) (App Router)
-   **UI Library**: [React](https://react.dev/)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
-   **Backend & Database**: [Supabase](https://supabase.com/) (PostgreSQL)

## Architecture Overview

The application follows a modern Jamstack architecture where the Next.js frontend communicates directly with the Supabase backend.

### Database Schema

The OpenAPI structure is decomposed into three main tables in a PostgreSQL database managed by Supabase:

1.  `swagger_projects`: Stores the metadata for each high-level project.
2.  `swagger_paths`: Stores each individual API endpoint, linked to a project.
3.  `swagger_definitions`: Stores each data model (schema), linked to a project.

<details>
<summary>View Initial SQL Schema</summary>

```sql
-- Create the swagger_projects table
CREATE TABLE swagger_projects (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    openapi_version TEXT NOT NULL DEFAULT '3.0.0',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Create the swagger_paths table
CREATE TABLE swagger_paths (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id uuid REFERENCES swagger_projects(id) ON DELETE CASCADE,
    path_string TEXT NOT NULL,
    http_method TEXT NOT NULL,
    definition JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create the swagger_definitions table
CREATE TABLE swagger_definitions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id uuid REFERENCES swagger_projects(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    definition JSONB NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);
```

</details>

### API Endpoints

A RESTful API is implemented using Next.js API Routes to handle all data operations:

-   `POST /api/projects`: Create a new project.
-   `GET /api/projects`: Get a list of all projects.
-   `POST /api/projects/[projectId]/paths`: Create a new path for a project.
-   `PUT /api/paths/[pathId]`: Update a specific path.
-   `DELETE /api/paths/[pathId]`: Delete a specific path.
-   `POST /api/projects/[projectId]/definitions`: Create a new definition for a project.
-   `PUT /api/definitions/[definitionId]`: Update a specific definition.
-   `DELETE /api/definitions/[definitionId]`: Delete a specific definition.
-   `GET /api/swagger/[projectId]`: Dynamically generate the full OpenAPI JSON document.

## MCP (Model Context Protocol) Service

Swagger Helper includes an MCP service to allow external applications to manage Swagger projects programmatically.

### Available MCP Endpoints

The MCP service provides the following endpoints:

#### Execute Endpoint
- `/mcp/execute` (POST) - Execute specific tools

#### Standard MCP Endpoint
- `/mcp/list-tools` (GET) - List all available tools with their schemas
- Alternatively, you can call the `list-tools` tool via POST to `/mcp/execute` which returns an array of available tool names.

### Available MCP Tools

The MCP service provides the following tools for managing Swagger projects:

- `createSwaggerProject` - Create a new Swagger project
- `getSwaggerProject` - Retrieve a specific project by ID
- `updateSwaggerProject` - Update project details
- `deleteSwaggerProject` - Delete a project and its associated data
- `listSwaggerProjects` - List all projects with optional pagination
- `createSwaggerPath` - Add a new API path to a project
- `getSwaggerPath` - Retrieve a specific path by ID
- `updateSwaggerPath` - Update path details
- `deleteSwaggerPath` - Delete a path from a project
- `createSwaggerDefinition` - Add a new schema definition
- `getSwaggerDefinition` - Retrieve a specific definition by ID
- `updateSwaggerDefinition` - Update definition details
- `deleteSwaggerDefinition` - Delete a definition from a project
- `generateOpenApiDocument` - Generate complete OpenAPI JSON document

### Using the MCP Service in an MCP Client

To use the MCP service in an MCP client, configure your client to connect to the `/mcp/execute` endpoint. The service accepts POST requests with a JSON body containing the tool name and parameters:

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

The endpoint will return the result of the operation or an error message. For complete documentation of all tools and their parameters, refer to the `app/mcp/README.md` file.

## Getting Started

To run this project locally, follow these steps:

1.  **Clone the repository**
    ```bash
    git clone <repository-url>
    cd swagger-helper
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Set up Supabase**
    -   Create a new project on [Supabase](https://supabase.com/).
    -   Go to the "SQL Editor" and run the schema script found in the "Architecture Overview" section above to create the tables.
    -   Navigate to "Project Settings" > "API" to find your project URL and `anon` key.

4.  **Configure Environment Variables**
    -   Create a new file named `.env` in the root of the project.
    -   Add your Supabase credentials to it. **Note:** Your anon key may be named `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY`.

    ```env
    # .env.example
    NEXT_PUBLIC_SUPABASE_URL="YOUR_SUPABASE_URL"
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY="YOUR_SUPABASE_ANON_KEY"
    ```

5.  **Run the development server**
    ```bash
    npm run dev
    ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
