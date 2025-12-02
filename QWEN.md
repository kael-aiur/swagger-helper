# Swagger Helper Project Context

## Project Overview
Swagger Helper is a web-based application designed to manage Swagger/OpenAPI documents in a structured, database-driven way. Instead of dealing with large, monolithic YAML or JSON files, this tool treats Swagger projects, paths, and definitions as individual, manageable objects with full CRUD (Create, Read, Update, Delete) capabilities.

The core goal is to provide a user-friendly interface for API lifecycle management and to dynamically generate a standard, compliant OpenAPI JSON document on demand.

## Tech Stack
- **Framework**: [Next.js](https://nextjs.org/) (App Router) v16.0.3
- **UI Library**: [React](https://react.dev/) v19.2.0
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Backend & Database**: [Supabase](https://supabase.com/) (PostgreSQL)
- **Language**: TypeScript

## Architecture
The application follows a modern Jamstack architecture where the Next.js frontend communicates directly with the Supabase backend.

### Database Schema
The OpenAPI structure is decomposed into three main tables in a PostgreSQL database managed by Supabase:

1. `swagger_projects`: Stores the metadata for each high-level project.
2. `swagger_paths`: Stores each individual API endpoint, linked to a project.
3. `swagger_definitions`: Stores each data model (schema), linked to a project.

### Key Files and Directories
- `/app`: Contains the Next.js app router structure with:
  - `/api`: REST API routes for CRUD operations (projects, paths, definitions)
  - `/components`: Reusable React components for project management
  - `/projects`: Project-specific pages
  - `layout.tsx`, `page.tsx`: Main layout and home page
- `/lib`: Contains utility functions and shared logic
- `/public`: Static assets
- `.env`: Environment variables for Supabase configuration

## Development Commands
- `npm run dev`: Start the development server
- `npm run build`: Build the application for production
- `npm run start`: Start the production server
- `npm run lint`: Run ESLint for code quality checking

## Environment Variables
The application requires the following environment variables:
- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY`: Your Supabase anon key

## API Endpoints
- `POST /api/projects`: Create a new project
- `GET /api/projects`: Get a list of all projects
- `POST /api/projects/[projectId]/paths`: Create a new path for a project
- `PUT /api/paths/[pathId]`: Update a specific path
- `DELETE /api/paths/[pathId]`: Delete a specific path
- `POST /api/projects/[projectId]/definitions`: Create a new definition for a project
- `PUT /api/definitions/[definitionId]`: Update a specific definition
- `DELETE /api/definitions/[definitionId]`: Delete a specific definition
- `GET /api/swagger/[projectId]`: Dynamically generate the full OpenAPI JSON document

## Development Conventions
- Uses Next.js App Router with TypeScript
- Follows React best practices with functional components and hooks
- Implements Tailwind CSS for styling
- Uses Supabase for backend services and authentication
- Follows RESTful API design principles
- Components are organized in the `/app/components` directory
- API routes follow the Next.js App Router convention in `/app/api`

## Key Components
- `CreateProjectModal.tsx`: Modal for creating new projects
- `DefinitionManager.tsx`: Component for managing data definitions
- `DefinitionModal.tsx`: Modal for creating/editing definitions
- `PathManager.tsx`: Component for managing API paths
- `PathModal.tsx`: Modal for creating/editing paths
- `ProjectClientPage.tsx`: Client-side page for project management
- `ProjectDetailClientPage.tsx`: Client-side page for viewing project details