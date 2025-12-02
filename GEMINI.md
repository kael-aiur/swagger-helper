# GEMINI.md

## Project Overview

This is a Next.js project that serves as a "Swagger Helper." It's a web-based application designed to manage Swagger/OpenAPI documents in a structured, database-driven way. It uses Supabase for its backend and database (PostgreSQL). The application allows for full CRUD operations on Swagger projects, paths, and definitions, and can dynamically generate a standard, compliant OpenAPI JSON document on demand. The UI is built with React and Tailwind CSS.

Authentication is handled by Supabase Auth, with GitHub as the OAuth provider.

## Building and Running

### Prerequisites

- Node.js
- npm
- A Supabase account

### Installation

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Set up your Supabase project and get your URL and anon key.
4.  Create a `.env.local` file in the root of the project and add your Supabase credentials:
    ```env
    NEXT_PUBLIC_SUPABASE_URL="YOUR_SUPABASE_URL"
    NEXT_PUBLIC_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"
    ```
5.  Run the database schema script from the `README.md` in your Supabase SQL Editor to create the necessary tables.

### Running the application

-   **Development:**
    ```bash
    npm run dev
    ```
    This will start the development server on `http://localhost:3000`.

-   **Production Build:**
    ```bash
    npm run build
    ```

-   **Start Production Server:**
    ```bash
    npm run start
    ```

### Linting

To run the linter, use:
```bash
npm run lint
```

## Development Conventions

The project uses the Next.js App Router, which means that pages, layouts, and API routes are co-located in the `app` directory. Components are located in `app/components`.

The project uses Tailwind CSS for styling.

The project uses ESLint for linting, with the `eslint-config-next` configuration.
