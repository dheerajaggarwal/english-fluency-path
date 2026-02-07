# UX Patterns

FluencyPath employs specific user experience patterns to ensure the learning process is seamless and forgiving.

## Per-Mode State Preservation
One of the most critical UX features is the "memory" within the Speaking and Writing tools.
*   **The Problem:** In many apps, switching tabs (e.g., from "Write about a Topic" to "Describe an Image") clears your input. This is frustrating if you were just checking a prompt.
*   **The Solution:** We implemented a local caching system. If you start writing an essay about "Technology," switch to the "Interview" tab to generate a question, and then switch back, your essay draft is exactly where you left it.

## The Matrix Grid Layout
To organize large amounts of video content without overwhelming the user, we utilized a "YouTube Matrix" style grid.
*   **Responsive Design:** The grid adapts from 1 to 4 columns based on screen size.
*   **Visual Hierarchy:** Thumbnails are prominent, with metadata (like categories or "Watched" badges) overlaid subtly to keep the interface clean.

## Zero-Dependency Visualization
Instead of importing heavy charting libraries that slow down the app, we built our progress charts using pure **SVG**.
*   **Performance:** The app loads faster because there is no extra JavaScript bundle to parse.
*   **Customization:** We have pixel-perfect control over the gradients, tooltips, and animations, ensuring the chart matches the app's exact aesthetic.
