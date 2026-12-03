# TaskFlow

A full-stack Kanban task management application built with Next.js 14, TypeScript, Prisma, and Tailwind CSS.

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue?style=flat-square&logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-SQLite-2D3748?style=flat-square&logo=prisma)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=flat-square&logo=tailwind-css)

## Features

- **Kanban Board** — Organize tasks across To Do, In Progress, and Done columns
- **Drag & Drop** — Move tasks between columns with native HTML5 drag and drop
- **Full CRUD** — Create, read, update, and delete tasks with a polished UI
- **Task Details** — Title, description, priority (Low/Medium/High/Urgent), due date, and labels
- **Search & Filter** — Filter tasks by priority level and search by title or description
- **Multiple Boards** — Create, rename, switch between, and delete boards
- **Server Actions** — All mutations use Next.js server actions for type-safe, server-side data handling
- **Prisma + SQLite** — Zero-config database with full schema migrations and seed data
- **Responsive Design** — Works on desktop, tablet, and mobile
- **Dark Theme** — Clean, modern dark UI built with Tailwind CSS

## Screenshots

<!-- Add screenshots here -->
<!-- ![Board View](screenshots/board.png) -->
<!-- ![Task Detail](screenshots/detail.png) -->

## Tech Stack

| Layer     | Technology                     |
| --------- | ------------------------------ |
| Framework | Next.js 14 (App Router)        |
| Language  | TypeScript (strict mode)       |
| Styling   | Tailwind CSS                   |
| Database  | SQLite via Prisma ORM          |
| Mutations | Next.js Server Actions         |
| DnD       | Native HTML5 Drag and Drop API |

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/taskflow.git
cd taskflow

# Install dependencies
make install
# or: npm install

# Set up the database (generate client, push schema, seed data)
make db-setup
# or: npm run db:setup

# Start the development server
make dev
# or: npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Commands

| Command          | Description                                  |
| ---------------- | -------------------------------------------- |
| `make install`   | Install all dependencies                     |
| `make dev`       | Start development server                     |
| `make build`     | Create production build                      |
| `make start`     | Start production server                      |
| `make db-setup`  | Generate Prisma client, push schema, and seed |
| `make db-seed`   | Re-seed the database with sample data        |
| `make db-studio` | Open Prisma Studio (database GUI)            |
| `make lint`      | Run ESLint                                   |
| `make clean`     | Remove build artifacts and node_modules      |

## Project Structure

```
taskflow/
├── prisma/
│   ├── schema.prisma          # Database schema (Board, Task, Label, TaskLabel)
│   └── seed.ts                # Seed script with sample data
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout with Inter font + dark mode
│   │   ├── page.tsx           # Home — redirects to first board or shows welcome
│   │   ├── globals.css        # Tailwind + custom component classes
│   │   ├── api/tasks/route.ts # REST API for tasks (GET, POST, PATCH, DELETE)
│   │   └── board/[id]/page.tsx # Individual board view
│   ├── components/
│   │   ├── Board.tsx          # Main kanban board with state management
│   │   ├── Column.tsx         # Status column with drag-and-drop target
│   │   ├── TaskCard.tsx       # Draggable task card with priority + labels
│   │   ├── CreateTaskModal.tsx # Modal form for creating tasks
│   │   ├── TaskDetail.tsx     # Side panel for viewing/editing task details
│   │   ├── Header.tsx         # App header with board switcher
│   │   └── SearchFilter.tsx   # Search bar + priority filter buttons
│   ├── lib/
│   │   ├── prisma.ts          # Prisma client singleton (dev-safe)
│   │   └── actions.ts         # Server actions for all mutations
│   └── types/
│       └── index.ts           # TypeScript types + configuration constants
├── package.json
├── tsconfig.json              # Strict TypeScript configuration
├── tailwind.config.ts         # Custom theme with board colors + animations
├── next.config.mjs
└── Makefile
```

## Data Model

```
Board 1──* Task *──* Label
```

- **Board**: `id`, `name`, `createdAt`, `updatedAt`
- **Task**: `id`, `title`, `description`, `status`, `priority`, `order`, `dueDate`, `boardId`, `createdAt`, `updatedAt`
- **Label**: `id`, `name`, `color`
- **TaskLabel**: `taskId`, `labelId` (junction table for many-to-many)

## Architecture Decisions

- **Server Actions over API routes**: Mutations use server actions for co-located, type-safe data handling. The REST API exists as an alternative interface for external integrations.
- **SQLite**: Zero configuration, single-file database. Portable and perfect for development. Swap to PostgreSQL by changing the Prisma datasource.
- **Native drag and drop**: No external library needed. HTML5 DnD API keeps the bundle small and the implementation transparent.
- **Prisma singleton**: Prevents connection exhaustion during development hot reloads.
- **Optimistic ordering**: Tasks maintain an `order` field per column to preserve user-arranged positions across page loads.

## License

MIT

## Persistent demo

Copy `.env.example` to `.env` before running Prisma commands locally. The
default URL opens the same SQLite file used by earlier versions. To run the
app with a persistent volume:

```sh
docker build -t taskflow .
docker run --rm -p 127.0.0.1:3000:3000 -v taskflow-data:/data taskflow
```

Open http://localhost:3000, create a board, add a task and move it to another
column. This is a shared board demo with no sign-in. Use an isolated instance
with sample data when demonstrating it.

## Vercel and PostgreSQL

For a fresh Supabase database schema, apply `prisma/postgres/schema.sql` with
your migration role. Use a dedicated schema and restrict its application
role to the TaskFlow tables. Set the server-only `DATABASE_URL` to the
transaction pooler URI with `pgbouncer=true` and the dedicated schema name.
The production build generates a PostgreSQL Prisma client when it detects
a PostgreSQL URL. Local development and the container use SQLite.
