# Campus Shelf Scout

Build a modern academic web dashboard called "RTC Smart Library Assistant" for Rathinam Technical Campus (Department of AI & ML).

Layout & Sidebar:

Clean academic UI with a left sidebar showing Campus Library Stats (Total Capacity: 240, Open Zones: 3, Active AI Models: 2) and a "Demo Mode" toggle that pre-loads sample data automatically.

Create 3 interactive tabs with no file uploads or camera recordings required:

Tab 1: Live Seat & Occupancy Tracker (AI Zone Analytics)

Provide interactive zone selector buttons (Main Reading Hall - Floor 1, Reference Section - Floor 2, Digital Library - Ground Floor) and scenario presets (Quiet Morning, Peak Exam Hours, Afternoon Study) that visually display an interactive floor-plan seat map with detected occupied vs. available seats.

Include an adjustable Total Zone Capacity slider and an "Occupied Seats" simulation slider so users can test how the system responds in real time.

Display 3 KPI cards: Occupied Seats, Available Seats, and Occupancy %, plus a dynamic status banner recommending whether to stay in the current zone or move to a quieter floor (e.g., Floor 2 Reference Hall).

Tab 2: Smart Book & Syllabus Finder (AI Search)

Include a built-in catalog of 12 AI/ML, Computer Vision, NLP, Data Structures, and Mathematics textbooks with Title, Author, Course Code, Topics, Shelf Location (e.g., "Floor 1 - Rack A3"), and Availability Status.

Support natural-language search with abbreviation expansion (CNN, NLP, ML, CV, DSA) and keyword/TF-IDF similarity matching.

Include both a paste-text syllabus box (with one-click sample syllabus presets like "AI & Machine Learning Syllabus" or "Computer Vision Syllabus") and an optional .pdf syllabus uploader to extract key topics and recommend matching books with exact shelf numbers.

Tab 3: AI Architecture & Tools Declaration

Display a clean visual workflow breakdown showing both pipelines (Zone Sensor Data → Occupancy Detection Model → Seat Availability Analytics and Syllabus Topics → NLP Keyword Extraction → Catalog Matching) along with a summary card of the AI stack used.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://campus-shelf-scout.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b465ad4e-27b4-4fe9-91a4-dd1a95e8dacd).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
