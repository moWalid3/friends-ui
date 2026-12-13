# Friends UI

A modern, full-featured social networking frontend for discovering members, expressing likes, managing profiles and photos, exchanging real-time messages, and administering the community.

Built with **Angular 22**, **TypeScript 6**, **Tailwind CSS 4**, **RxJS**, **SignalR**, and the **Optimus UI (PrimeNG)** component library.

> **Repository scope:** This repository contains the frontend application. It is designed to work with a separate ASP.NET backend that exposes REST endpoints and SignalR hubs.

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Route Map](#route-map)
- [Backend Integration](#backend-integration)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Available Scripts](#available-scripts)
- [Testing](#testing)
- [Production Build](#production-build)
- [Project Structure](#project-structure)
- [Security and State Management](#security-and-state-management)
- [Known Considerations](#known-considerations)
- [Future Improvements](#future-improvements)

## Overview

Friends UI is a responsive social discovery application that provides an end-to-end user experience for creating an account, discovering and filtering members, viewing detailed profiles, liking other members, managing photos, and communicating through real-time chat.

The interface also includes role-protected administration areas for managing member roles and reviewing photo submissions.

## Key Features

### Authentication and Account Access

- Registration through a two-step, validated sign-up flow
- Sign-in and sign-out
- Automatic token refresh
- Secure credential handling with bearer authentication
- Guest and authenticated route protection
- Role-based access for administrator and moderator features

### Member Discovery

- Paginated member directory
- Search by name or city
- Age-range filtering
- Gender filtering
- Sorting by join date or last activity
- Applied-filter summaries
- Loading placeholders and empty states
- Like/unlike controls with optimistic UI updates

### Profiles and Photos

- Detailed public member profiles
- Member photos and profile information
- Editable personal profile details
- Gender, date of birth, city, country, and description management
- Multipart photo uploads
- Main-photo selection and photo deletion
- Photo approval workflow for privileged roles

### Likes and Connections

- Sent likes
- Received likes
- Mutual likes
- Paginated result views
- In-memory liked-member state synchronized with API responses

### Real-Time Communication

- SignalR chat integration
- Real conversation and participant history
- Send and receive messages in real time
- Unread-message counts
- Mark-as-read behavior
- Pagination for older messages
- Connection, reconnecting, and error states
- SignalR presence integration
- Online/offline member status updates

### Administration

- User directory
- Role assignment and updates
- Admin access control
- Moderator and administrator photo review
- Photo approval and rejection actions
- Confirmation and toast feedback

### User Experience

- Responsive desktop and mobile layouts
- Optimus UI components and Tailwind CSS styling
- Custom light and dark themes
- Theme preference persisted in local storage
- Global loading indicator
- Route transitions
- Centralized HTTP error handling
- Not-found and server-error views

## Technology Stack

| Area                 | Technology                                     |
| -------------------- | ---------------------------------------------- |
| Framework            | Angular 22                                     |
| Language             | TypeScript 6                                   |
| Styling              | Tailwind CSS 4, custom CSS                     |
| UI Library           | Optimus UI (PrimeNG)                           |
| Routing              | Angular Router with lazy-loaded components     |
| State Management     | Angular signals and computed signals           |
| HTTP                 | Angular HttpClient and functional interceptors |
| Real-Time            | Microsoft SignalR                              |
| Reactive Programming | RxJS 7                                         |
| Testing              | Vitest through Angular unit-test tooling       |
| Package Manager      | npm                                            |

## Application Architecture

The application follows a feature-oriented Angular structure:

- `features/` contains routed pages and feature components.
- `core/` contains reusable services, guards, interceptors, models, pipes, helpers, and theme configuration.
- `shared/` contains application-wide UI views and components.
- `layout/` contains the navigation shell.
- `environments/` contains API and environment-specific settings.

Angular standalone components and lazy-loaded routes are used to keep feature code modular and reduce the initial production bundle.

### HTTP Pipeline

HTTP requests pass through four functional interceptors:

1. **JWT interceptor** — attaches the current bearer token.
2. **Error interceptor** — maps authorization, validation, route, and server errors.
3. **Loading interceptor** — tracks pending HTTP activity for the global loading indicator.
4. **Cache interceptor** — caches GET responses for five minutes and invalidates relevant data after mutations.

### State Management

The application uses Angular signals for reactive, service-level and component-level state. Examples include:

- Current authenticated user
- Member discovery results and filters
- Liked member IDs
- Conversations and messages
- Online member IDs
- Loading and connection status
- Dark/light theme preference

## Route Map

| Route                   | Access             | Description                      |
| ----------------------- | ------------------ | -------------------------------- |
| `/`                     | Public             | Landing page                     |
| `/sign-in`              | Guest              | Sign in                          |
| `/sign-up`              | Guest              | Multi-step registration          |
| `/members`              | Authenticated      | Discover and filter members      |
| `/members/:id/profile`  | Authenticated      | View member profile              |
| `/members/:id/photos`   | Authenticated      | View member photos               |
| `/members/:id/messages` | Authenticated      | Open a member conversation       |
| `/messages`             | Authenticated      | Conversation list                |
| `/messages/:id`         | Authenticated      | Member chat thread               |
| `/likes`                | Authenticated      | Sent, received, and mutual likes |
| `/profile/edit`         | Authenticated      | Edit own profile                 |
| `/profile/photos`       | Authenticated      | Manage own photos                |
| `/admin/users`          | Admin              | Manage users and roles           |
| `/admin/photos`         | Admin or Moderator | Review pending photos            |
| `/server-error`         | Public             | Server error view                |
| `/**`                   | Public             | Not-found view                   |

## Backend Integration

The frontend communicates with a REST API and the following SignalR endpoints:

| Integration    | Endpoint or Hub                                                                      |
| -------------- | ------------------------------------------------------------------------------------ |
| Authentication | `/auth/register`, `/auth/login`, `/auth/refresh-token`, `/auth/logout`               |
| Members        | `/members` and `/members/:id`                                                        |
| Likes          | `/likes/:targetMemberId`, `/likes/sent`, `/likes/received`, `/likes/mutual`          |
| Photos         | `/photos`, `/photos/:memberId`, `/photos/:photoId/set-main`                          |
| Messages       | `/messages/conversations`, `/messages/:memberId`                                     |
| Administration | `/admin/users-with-roles`, `/admin/edit-roles/:id`, `/admin/pending-approval-photos` |
| Chat Hub       | `/hubs/chat`                                                                         |
| Presence Hub   | `/hubs/presence`                                                                     |

All protected REST requests use the bearer token supplied by the authentication service. Cookie credentials are enabled for authentication operations that rely on refresh tokens.

## Getting Started

### Prerequisites

- Node.js 20 or newer is recommended
- npm
- Angular CLI 22 or newer
- The backend API running locally

### Installation

1. Clone the repository:

```bash
git clone <your-repository-url>
cd friends-ui
```

2. Install dependencies:

```bash
npm install
```

3. Configure the development API URL in `src/environments/environment.development.ts`.

4. Start the frontend:

```bash
npm start
```

The development server runs at `http://localhost:4200` by default.

### Running with the Backend

For local development, the frontend defaults to:

```text
https://localhost:7025
```

Start the backend and ensure its CORS configuration allows the Angular origin, typically:

```text
http://localhost:4200
```

The backend must also allow the authentication credentials and expose the REST and SignalR routes documented above.

## Environment Configuration

Environment settings are located in:

- `src/environments/environment.ts` — production configuration
- `src/environments/environment.development.ts` — development configuration

```ts
export const environment = {
  production: false,
  baseUrl: 'https://localhost:7025',
  tokenExpirationInMinutes: 25,
};
```

For production, set `baseUrl` to the deployed API URL. If the frontend and backend are hosted on the same origin, `baseUrl` can be an empty string or a configured API prefix.

### Demo Admin Account

The sign-in page includes a practice administrator account sourced from the environment configuration:

```text
Email: admin@gmail.com
Password: Pa$$w0rd
```

This should be replaced or removed before publishing a public deployment unless it intentionally provides access to a demo environment.

## Available Scripts

| Command                   | Description                                  |
| ------------------------- | -------------------------------------------- |
| `npm start`               | Start the Angular development server         |
| `npm run build`           | Create a production build in `dist/`         |
| `npm run watch`           | Build continuously with development settings |
| `npm test`                | Run the Vitest unit test suite               |
| `npm run ng -- <command>` | Run an Angular CLI command directly          |

## Testing

Run unit tests once:

```bash
npm test -- --watch=false
```

Run tests in watch mode:

```bash
npm test
```

Tests are located alongside application source files using Angular’s unit-test setup. The initial app test currently contains the generated title assertion, while the application no longer renders that generated title; test setup should be expanded and updated as application coverage grows.

## Production Build

Create an optimized production build:

```bash
npm run build
```

Build output is generated inside the `dist/` directory. Configure the production `baseUrl` before deploying and use HTTPS for both the frontend and backend.

The production configuration currently sets an initial bundle maximum of 1 MB. If the bundle grows, review lazy-loading boundaries and update the budget deliberately rather than ignoring the warning.

## Project Structure

```text
friends-ui/
├── public/                 # Static public assets
├── src/
│   ├── app/                # Root component, routes, and application config
│   ├── core/
│   │   ├── constants/      # Theme presets
│   │   ├── guards/         # Authentication and role guards
│   │   ├── helpers/        # Validators and date utilities
│   │   ├── interceptors/   # HTTP authentication, error, loading, and caching
│   │   ├── pipes/          # Age and relative-time pipes
│   │   ├── services/       # API and application-state services
│   │   └── types/          # Domain and API interfaces
│   ├── environments/       # Development and production settings
│   ├── features/
│   │   ├── admin/          # User and photo administration
│   │   ├── auth/           # Sign-in and sign-up
│   │   ├── home/           # Landing experience
│   │   ├── likes/          # Sent, received, and mutual likes
│   │   ├── members/        # Discovery and member detail views
│   │   ├── messages/       # Conversation interface
│   │   └── profile/        # Profile editing and photo management
│   ├── layout/             # Application navigation
│   └── shared/             # Loading, not-found, and server-error views
├── angular.json            # Angular build and test configuration
├── package.json            # Dependencies and npm scripts
└── README.md
```

## Security and State Management

- HTTP bearer tokens are attached by an interceptor, not manually on every request.
- Authentication state is restored through the refresh-token endpoint during application initialization.
- Route guards protect authenticated areas and role-specific administration routes.
- Registration and profile forms use reactive-form validation.
- Message content has a 1–2000 character limit in the client.
- Failed like mutations revert optimistic UI state.
- The app stops real-time connections when the authenticated user changes or logs out.
- API errors are handled centrally, with dedicated handling for 400, 401, 404, and 500 responses.

## Known Considerations

- The production environment currently uses `baseUrl: ''`; it must be changed before production deployment unless an API proxy or same-origin strategy is used.
- The demo credentials should not be deployed as real public credentials.
- The existing app test needs provider setup and updated assertions.
- The current production bundle exceeds the configured 1 MB initial-bundle limit, so the build reports an error until the application bundle is optimized or the budget is intentionally adjusted.
- API and SignalR endpoints must remain consistent with the backend implementation.

## Future Improvements

- Add comprehensive unit and end-to-end test coverage
- Introduce environment-specific API proxy configuration
- Add internationalization and accessibility auditing
- Add media validation and image cropping before upload
- Improve pagination and virtualized long chat histories
- Add API client generation from an OpenAPI specification
- Integrate user-facing toast and error notification coverage consistently across features

## License

Add a license file and the selected license terms here before distributing the application publicly.
