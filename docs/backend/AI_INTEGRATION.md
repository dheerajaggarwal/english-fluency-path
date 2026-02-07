# AI Integration

FluencyPath leverages artificial intelligence to provide a personalized and interactive learning experience.

## Google Gemini API
The app uses the Gemini Flash model to handle logic-heavy linguistic tasks:
*   **Prompt Generation**: Generates creative writing topics and challenging interview questions tailored for English learners.
*   **Audio Analysis**: Parses uploaded voice recordings to provide feedback on pronunciation and overall fluency.
*   **Writing Feedback**: Analyzes text for grammar, vocabulary variety, and tone, assigning a CEFR level (A1-C2).
*   **Motivation**: Crafts personalized coaching messages based on the user's daily achievements and streaks.

## Image Generation
For visual prompts, FluencyPath integrates with:
*   **Pollinations.ai**: Generates unique images on-demand based on descriptive prompts crafted by Gemini.
*   **Picsum Photos**: Provides high-quality, random images for quick descriptive practice.

## Backend Proxy Pattern
To maintain a responsive and modern architecture, all AI requests are handled through a server-side proxy. This ensures that complex generation logic is managed efficiently before being served to the frontend.
