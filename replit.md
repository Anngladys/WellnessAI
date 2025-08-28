# Overview

WellnessAI is a guided e-journal and wellness AI platform designed for African users. The application provides culturally-sensitive journaling prompts, AI-driven insights, and wellness tracking with multilingual support (English, Swahili, French). The platform serves both individual users and organizations, offering personal wellness dashboards and corporate HR insights while maintaining privacy and ethical AI practices.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client uses a modern React-based Single Page Application (SPA) built with TypeScript and Vite. The architecture follows a component-based pattern with shadcn/ui components for consistent UI design. The application uses Wouter for client-side routing and TanStack Query for server state management. The styling is implemented with Tailwind CSS using CSS variables for theming.

## Backend Architecture
The server is built with Express.js and TypeScript, following a RESTful API design. The application uses a layered architecture with separate concerns for routes, services, and data access. Authentication is handled through Replit's OIDC system with session management. The server includes middleware for logging, error handling, and request processing.

## Database Layer
The application uses Drizzle ORM with PostgreSQL as the primary database. The database schema includes tables for users, journal entries, mood tracking, organizations, prompts, and subscriptions. The schema supports multilingual content, AI analysis storage, and role-based access control for different user types (individual, HR manager, admin).

## AI Integration
OpenAI's GPT-5 model is integrated for journal entry analysis, providing both friendly and professional summaries. The AI service includes cultural sensitivity features specifically designed for African contexts, supporting multiple languages and providing appropriate wellness suggestions and risk assessments.

## Authentication & Authorization
The system uses Replit Auth with OpenID Connect for user authentication. Session management is implemented with PostgreSQL session storage using connect-pg-simple. Role-based access control differentiates between individual users, HR managers, and administrators with appropriate permission levels.

## Multilingual Support
The application supports English, Swahili, and French through an i18n system. Language selection affects both UI content and AI analysis prompts, ensuring culturally appropriate responses and suggestions.

# External Dependencies

- **Database**: PostgreSQL via Neon Database with WebSocket support for serverless deployment
- **Authentication**: Replit OIDC system for user authentication and session management
- **AI Services**: OpenAI API (GPT-5) for journal analysis and wellness insights
- **UI Framework**: Radix UI components for accessible, unstyled UI primitives
- **Charts**: Recharts library for data visualization and mood tracking displays
- **Session Storage**: PostgreSQL-backed session storage via connect-pg-simple
- **Build Tools**: Vite for frontend bundling and esbuild for server-side compilation
- **Styling**: Tailwind CSS for utility-first styling with custom CSS variables
- **Type Safety**: TypeScript across the entire stack with Zod for runtime validation