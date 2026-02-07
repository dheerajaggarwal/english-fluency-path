# Folder Structure

This map provides a high-level overview of the FluencyPath codebase organization.

```text
/
├── api/                # Backend Express server and route handlers
├── components/         # Reusable React UI components
│   ├── AdminPanel.tsx  # Dashboard for managing content
│   ├── AudioRecorder.tsx # Core Speaking Lab component
│   ├── Auth.tsx        # Authentication screens
│   ├── Layout.tsx      # Main app wrapper and header
│   ├── ProficiencyBadge.tsx # Level logic and progress charts
│   ├── VideoList.tsx   # Curated listening paths grid
│   └── WritingForm.tsx # Core Writing Studio component
├── docs/               # Project documentation (you are here)
├── services/           # External service integrations
│   ├── firebase.js     # Firestore initialization
│   └── geminiService.ts # Frontend bridge to the Gemini AI proxy
├── App.tsx             # Root component and route definitions
├── constants.ts        # Static data (ICONS, Questions, Topics)
├── prompts.ts          # System prompts for AI feedback
└── server.js           # Production server entry point
```

## Key Directories

### `api/`
Contains the server-side logic. All requests to Gemini or Firestore are proxied through this layer to ensure keys remain secure.

### `components/`
The UI layer. Each major learning mode (Speaking, Writing, Listening) has a dedicated component that manages its own transient state (e.g., preserving your progress while switching tabs).

### `services/`
Acts as the glue between the frontend and the backend APIs. The `geminiService.ts` handles the communication with the backend AI proxy.

### `docs/`
Granular documentation covering every aspect of the project for users, administrators, and developers.
