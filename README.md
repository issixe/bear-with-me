# Call Stack

## Problem Statement

At Genesys, call center agents face lots of angry calls, daily. Some people can have a lot of trouble dealing with high conflict calls. 
Managers can also use an admin page to find the toughest conversations and create custom lessons.

Call Stack is a MERN web app for the Genesys FTL Project. It lets agents browse training modules and work through the lessons inside each one, providing direct and instant feedback for different situations. 

## Code Architecture

The client follows Clean Architecture, organized by layer:

```
mern/
├── client/src/
│   ├── domain/          # Entities: Module, Lesson, Session, User
│   ├── application/     # Use cases (ListModules, ListLessons) and services
│   ├── infrastructure/  # Data access (moduleData, lessonData)
│   └── interfaces/      # React components and UI
└── server/
    └── src/database/seeds/   # Seed data for modules and lessons
```
- The backend is split into routes, database access, and seeds. See [BACKEND.md](BACKEND.md) for the module-to-lesson shape.

## System Architecture

| Part | Tech | Hosted |
|---|---|---|
| Frontend | React + Vite | `localhost:5173` in dev [production host] |
| API | Node.js + Express | `localhost:5050` in dev [production host] |
| Database | MongoDB (Atlas) | MongoDB Atlas |

The React client calls the Express API (Vite proxies `/record` to port 5050 in dev). The API reads and writes MongoDB using `ATLAS_URI`.

## Installation

**Prerequisites:** Git, Node.js 18+, npm, and a MongoDB Atlas connection string (or local MongoDB).

```bash
git clone https://github.com/issixe/call-stack.git
cd call-stack

# install dependencies
cd mern/client && npm install
cd ../server && npm install

# configure environment
cd ../..
cp .env.example mern/server/config.env
```

Edit `mern/server/config.env`:

```env
ATLAS_URI=mongodb+srv://<username>:<password>@<cluster>.<projectId>.mongodb.net/employees?retryWrites=true&w=majority
PORT=5050
```

**Run the backend** (http://localhost:5050):

```bash
cd mern/server
node --env-file=config.env server.js
```

**Run the frontend** in a new terminal (http://localhost:5173):

```bash
cd mern/client
npm run dev
```

**Seed example content and a test user** (removes custom lessons from `bear_db`):

```bash
cd mern/server
npm run seed
```

To use the seeded test user, set `VITE_USER_ID=000000000000000000000001` in
`mern/client/.env.local` and restart the frontend if it's running.

**Troubleshooting:** if MongoDB won't connect, check `ATLAS_URI` and make sure your IP is allowed in Atlas.

### Agent
1. Open the app and view the list of available modules and custom lessons on the homepage.
2. Select a module to see its lessons.
3. Work through a lesson and get instant feedback with a scoring percentage, and streak.

### Admin
Go to `http://localhost:5173/admin` (same frontend, `/admin` route) to:
- **Find the worst conversations:** upload a JSON file of conversations and the app shows the 3 worst ones.
- **Create a custom lesson:** fill in the lesson details and it appears on the homepage for agents.
- View the employee dashboard and leaderboard.

## Team

- **Bianca Zhao**: [role, one line]
- **Isabel Liu**: [role, one line]
- **Jenny Bian**: [role, one line]
- **Norah Liu**: [role, one line]
- **Raymond Wu**: [role, one line]
