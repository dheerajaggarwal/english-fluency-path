# Key Frontend Components

The FluencyPath interface is built from several specialized React components, each managing a specific part of the learning journey.

## 1. Speaking Lab (`AudioRecorder.tsx`)
This component handles the entire speaking practice workflow:

![Speaking Lab](../screenshots/speaking_lab.png)

*   **Mode Selection:** Allows users to switch between "Custom Topic", "Describe Image", "Random Topic", and "Interview Question" modes.
*   **Media Capture:** Integrates with the browser's MediaRecorder API to capture voice input directly.
*   **State Management:** Preserves the current prompt and recording status even if the user navigates to a different tab within the component.

## 2. Writing Studio (`WritingForm.tsx`)
A focused environment for text-based practice:

![Writing Studio](../screenshots/writing_studio.png)

*   **Prompt Generation:** Fetches creative writing prompts or AI-generated image descriptions.
*   **Feedback Display:** Renders the AI's analysis in a structured, easy-to-read format with expandable sections for deep-dive corrections.
*   **Journal History:** Maintains a paginated list of all past entries, allowing users to revisit and rewrite previous topics.

## 3. Listening Grid (`VideoList.tsx`)
A responsive, "YouTube Matrix" style layout for consuming content:
*   **Visual Feedback:** Cards update visually to indicate "Watched" status.
*   **Filtering:** Users can group videos by specific attributes (like "Topic" or "Difficulty") to focus their study session.
*   **Progress Tracking:** Clearly displays how many videos in the current category have been completed.

## 4. Proficiency Badge (`ProficiencyBadge.tsx`)
The central hub for tracking user growth:
*   **Level Calculation:** Computes a weighted average of recent scores to display a dynamic CEFR level (1.0 - 6.0).
*   **Interactive Chart:** Contains a custom SVG area chart that visualizes the user's progress trajectory over time without needing external libraries.
