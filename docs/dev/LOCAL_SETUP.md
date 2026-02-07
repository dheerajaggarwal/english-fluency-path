# Local Developer Setup

Follow these instructions to run the FluencyPath development environment on your local machine.

## Prerequisites
*   **Node.js** (v18 or higher)
*   **npm** (Node Package Manager)

## 1. Installation
Clone the repository and install the dependencies:

```bash
git clone <repository-url>
cd fluencypath
npm install
```

## 2. Environment Configuration
Create a `.env` file in the root directory. You will need to populate it with your specific service keys:

```env
# Required for AI features
API_KEY=your_google_gemini_api_key

# Required for Firestore persistence (if using Firebase)
# If omitted, the app may fall back to local file persistence (db.json) depending on config.
FIREBASE_SERVICE_ACCOUNT={"type": "service_account", ...} 
```

## 3. Running the App
We use `concurrently` to run both the Vite frontend and the Node.js backend in a single terminal window.

```bash
npm run dev
```

*   **Frontend:** `http://localhost:5173`
*   **Backend:** `http://localhost:3003`

## 4. Building for Production
To create a production-ready build:

```bash
npm run build
```

This compiles the React application into the `dist/` folder, which is then served statically by the Node.js backend.
