# Bulk Video Import

To quickly populate the app with hundreds of videos, use the CSV Import feature.

## 1. Preparing your CSV
Your file must contain at least three specific columns (case-insensitive):
1.  **Title:** The name of the video.
2.  **URL:** The full YouTube link.
3.  **Category Name:** The exact name of an existing category in FluencyPath.

*Example:*
```csv
Title, URL, Category Name, Level
Intro to Grammar, https://youtube.com/..., Listening, Beginner
Advanced Phrasal Verbs, https://youtube.com/..., Listening, Advanced
```

## 2. Adding Custom Attributes
Any additional columns in your CSV (like "Level" or "Tense" in the example above) will be automatically imported as **Custom Attributes** for that video.

## 3. The Import Process
1.  In the Admin Panel, find the **"Bulk Import"** section.
2.  Click **"Import Videos (CSV)"**.
3.  Select your file.
4.  FluencyPath will process the file, match videos to categories, and provide a success summary.

*Tip: Click "Download Template" in the admin panel to get a correctly formatted starting file.*
