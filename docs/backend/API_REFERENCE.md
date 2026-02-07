# API Reference

The FluencyPath backend provides endpoints for authentication, content management, and AI services.

## Authentication
*   **POST `/api/signup`**: Creates a new user account.
*   **POST `/api/login`**: Authenticates a user and returns a session object.

## Content Management
*   **GET `/api/content`**: Fetches the global curated content (categories and videos).
*   **POST `/api/content`**: Updates the global content.

## User Data
*   **GET `/api/user/:userId`**: Retrieves specific user progress, entries, and settings.
*   **POST `/api/user/:userId`**: Updates user progress and saves new speaking or writing entries.

## AI Generation
*   **POST `/api/gemini/generate`**: A secure proxy for communicating with the Gemini AI engine to generate topics, questions, and feedback.
