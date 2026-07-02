# AGENTS.md - DevAnswers Backend

## Project Overview
DevAnswers is a Q&A platform backend built with Node.js, Express, and MongoDB.
It provides a REST API for managing questions, answers, tags, and users.

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express v5
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT tokens
- **Testing**: Vitest + Supertest

## Project Structure
- `src/models/` — Mongoose schemas for Question, Answer, User, Tag
- `src/services/` — Business logic layer. All database operations happen here.
- `src/controllers/` — HTTP layer. Extracts data from req, calls services, sends responses.
- `src/routes/` — Express routers. Connects URLs to controllers, applies middleware.
- `src/middleware/` — authHandler (JWT authentication), errorHandler (centralized errors)
- `src/utils/` — createAppError utility for consistent error creation
- `tests/unit/` — Unit tests for service functions using mocked database
- `tests/integration/` — Integration tests for API endpoints using in-memory MongoDB

## Architecture Pattern
This project follows a three-layer architecture:
1. **Routes** — define endpoints and apply middleware
2. **Controllers** — extract request data, call services, return responses
3. **Services** — contain all business logic and database interactions

Errors are thrown in services using `createAppError(message, statusCode)` and 
propagate automatically to the centralized error handler in Express v5.

## Code Conventions
- All service functions are named with the `Service` suffix (e.g. `getAllQuestionsService`)
- All controller functions match the route action (e.g. `getAllQuestions`)
- All successful responses follow this structure:
```json
  { "success": true, "message": "Descriptive message", "data": {} }
```
- All error responses are handled by `errorHandler.js` and follow this structure:
```json
  { "success": false, "message": "Error message" }
```
- Protected routes require a Bearer JWT token in the Authorization header
- Ownership checks compare `document.author.toString()` to `loggedInUser.id.toString()`
- Admin check uses `loggedInUser.isAdmin`
- Tags are accepted as comma-separated strings and resolved to IDs via `findOrCreateTag`

## Testing Conventions
- Unit tests mock all database models using `vi.mock()`
- Integration tests use an in-memory MongoDB via `mongodb-memory-server`
- At least 3 test cases per function covering success and error cases
- Auth tokens for tests are generated using `jwt.sign()` with `process.env.JWT_SECRET`

## API Endpoints
See the checklist in the problem statement for the full list of endpoints.
All routes are prefixed with `/api`.