<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
# FIELDNOTES — Project Instructions

## 1. Product Identity

FIELDNOTES is a personal exploration atlas.

Tagline: An evolving archive of places, memories and ideas.

It is NOT a conventional travel planner, photo gallery, or rigid journaling app.

Its purpose is to help users:
- Explore places and discover new perspectives.
- Preserve experiences, photographs, memories and ideas.
- Build connections between memories over time.
- Revisit and reinterpret their personal history.

## 2. Core Product Principles

- Map-first: The interactive map is the main entry point.
- Memory-first: Preserve experiences rather than manage itineraries.
- Freeform expression: Never force users to complete mandatory reflection forms.
- Photo-first capture: Saving photographs should be fast and effortless.
- Personal archive: Users should be able to search, revisit and connect memories.
- Private by default.
- User ownership: Original writing must never be overwritten by AI.

## 3. Core Features

### Explore
- Full-screen interactive map as the homepage.
- Real geographic foundation with editorial visual styling.
- Explore at regional, city and individual-place levels.
- Show visited places and places associated with memories.
- Support map filters and search.

### Trips
- Organize experiences by trip.
- A trip can contain multiple places and memories.
- Trips are optional; memories can exist independently.

### Memories
- Users can save photographs without writing.
- Users can write notes without photographs.
- Users can combine photographs and writing.
- Title, date, location and tags are optional metadata.
- Allow users to edit metadata later.
- Preserve original user writing.

### Connections
- Memories can reference other memories.
- Support internal links and backlinks.
- Use stable IDs rather than titles as references.
- AI-suggested connections may be added in the future.

### Archive
- Search and browse memories.
- Filter by time, location, trip and tags.

## 4. Data Model Principles

Core entities:
- User
- Trip
- Place
- Memory
- Media
- MemoryLink
- Tag

Important relationships:
- One Trip can contain multiple Memories.
- One Place can appear in multiple Trips.
- A Memory may exist without a Trip.
- A Memory may be associated with multiple Places.
- A Memory can contain multiple Media items.
- Memory links must use stable IDs.

Avoid unnecessary duplication of place and trip data.

## 5. Visual Design

Design direction: Editorial + Museum Archive.

Visual characteristics:
- Warm white backgrounds.
- Charcoal and muted grey typography.
- Muted olive, terracotta and occasional muted blue.
- Generous whitespace.
- Modern sans-serif combined with selected serif typography.
- Photography should be visually prominent.
- Minimal, calm and sophisticated interface.

Avoid:
- Highly saturated colors.
- Excessive rounded cards.
- Gamification.
- Unnecessary animations.
- Generic dashboard aesthetics.

Desktop: prioritize visual exploration and archive browsing.

Mobile: prioritize fast photo capture and convenient memory creation.

## 6. Technical Direction

Current stack:
- Next.js
- React
- TypeScript
- Tailwind CSS
- App Router

Planned technologies:
- Supabase / PostgreSQL
- Supabase Auth
- Supabase Storage
- MapLibre GL JS
- OpenStreetMap-compatible map tiles
- Vercel

Do not install additional dependencies without explaining why.

Do not introduce paid services without discussing alternatives first.

## 7. Development Rules

- Read relevant local Next.js documentation before using unfamiliar APIs.
- Follow the installed Next.js version, not outdated conventions.
- Build incrementally.
- Keep components modular and reusable.
- Use clear TypeScript types.
- Keep business logic separate from presentation where practical.
- Avoid unnecessary abstractions.
- Do not implement features outside the agreed scope.
- Explain important architectural decisions.
- Never overwrite existing project files without checking their contents first.
- Test the application after meaningful changes.

## 8. MVP Priorities

P0 — Essential:
- Responsive application layout.
- Interactive map homepage.
- Basic place exploration.
- Create, edit and delete memories.
- Photo upload.
- Basic trip organization.
- Memory archive.

P1 — Important:
- Search and filters.
- Memory connections.
- Backlinks.
- Improved mobile experience.

P2 — Future:
- Voice-to-text.
- OCR for museum labels and exhibits.
- Artwork recognition.
- AI-generated memory connections.
- Personal annual reviews.

Do not implement P1 or P2 features before the P0 foundation is stable.

## 9. Product Philosophy

FIELDNOTES should feel like a personal museum of lived experiences.

The interface should encourage exploration without demanding productivity.

Every design and technical decision should support this philosophy.