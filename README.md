# Bear With Me

Bear With Me is an interactive training web app for customer service agents to improve their ability to handle high-conflict situations by practicing in simulated customer conversations.

## Problem Domain

Customer service agents are constantly faced with frustrated, unhappy, and intense customer interactions. Agents rarely get the chance to practice handling high conflict situations in a safe, low-stake environment. Bear With Me is a continuous self-training application for agents to log on and quickly complete a lesson at any time.

Conversation flow within each lesson is dynamic, depending how the agent chooses to respond at each stage. At the end of each conversation, agents receieve a customer satisfaction score, providing immediate feedback on how the problem was handled.

Bear With Me lets agents browse training modules, practice on different lessons within the same domain, track progress, and engage with peers through the leaderboard. The admin view provides an employee overview, leaderboard, custom lesson uploads, and filtering past conversations for the lowest rated reviews.

## User Guide

**Hi, I'm Paul!** As a call center agent logging in for my shift, I would like a conflict resolution refresher before I start my calls today:

1. Open the home page.
2. Choose any training module.
3. Select a lesson to start a practice conversation.
4. Read the customer's message and choose from the available responses.
5. Continue through the conversation, noting the customer's mood.
6. At the end, view your lesson score, updated streak progress, and current points.
7. Use the leaderboard to compare weekly points with my team.

Customer-facing progress appears on the home page. The application can show
completed lessons, accumulated points, and daily streak status.

**Hi, I'm Amber!** As an admin, I would like to see how all of my employee are doing, create tailored lessons, and filter for the lowest rated called from my employees.

Open `http://localhost:5173/admin` to:

- Review employee overview and streak activity
- View the current team leaderboard
- Upload a JSON custom lesson to make additional training content available
- Upload a JSON collection of past conversations to identify the lowest-rated conversations and use them as training inspiration

Admin page for employee profiles are currently placeholders;
the custom lesson, employee overview, leaderboard, and conversation analysis
tools are the implemented admin features.

## Installation and Hosting

**Prerequisites**: Git, Node.js 18+ with npm, MongoDB Atlas or a local MongoDB deployment

### 1. Clone and configure

```bash
git clone https://github.com/issixe/bear-with-me.git
cd bear-with-me

# install dependencies
cd mern/client && npm install
cd ../server && npm install

# configure backend environment
cd ../..
cp .env.example mern/server/config.env
```

Edit `mern/server/config.env`:

```env
ATLAS_URI=<your_mongodb_connection_string>
PORT=5050
```

```bash
# configure frontend environment
cd ../..
cp .env.example mern/client/.env
```

Edit `mern/client/.env`:

```env
VITE_API_URL=http://localhost:5050
VITE_USER_ID= <an existing UserID in your database>
```

**Seed example content** (clears existing `modules` and `lessons` in database):

```bash
cd mern/server
npm run seed
```

**Run the backend** (http://localhost:5050):

```bash
cd mern/server
npm run seed
npm start
```

**Run the frontend** in a new terminal (http://localhost:5173):

```bash
cd mern/client
npm run dev
```

**Troubleshooting:** if MongoDB won't connect, check `ATLAS_URI` and make sure your IP is allowed in Atlas.

### Notes

**Seed example content and a test user** (removes custom lessons from `bear_db`):

Sample files for testing the FindWorstCalls use case and AddLesson use case can be found under the `sample_uploads` folder.

View our database setup [here](https://docs.google.com/document/d/1wgOqfGQ9vZcIo_cZ3XIfxlciC_a50yqEBUmMIkeSgPA/edit?usp=sharing)

## Code Architecture

This project is a MERN application with responsibilities separated by
architecture layer.

```text
mern/
├── client/src/
│   ├── interfaces/       # React pages, components, hooks, and navigation
│   ├── application/      # Frontend services and application operations
│   ├── domain/           # User, module, lesson, and session models
│   └── infrastructure/   # API client and external HTTP integration
└── server/src/
    ├── routes/           # Express HTTP route registration
    ├── interface_adapters/
    ├── application/      # Use cases and data-access boundaries
    ├── enterprise/       # Server-side entities
    └── database/         # MongoDB access and seed data
```

The React interface loads and updates state through hooks and application
services. Services use `apiClient` to call the Express API. On the server,
controllers accept HTTP input, interactors execute use cases, and MongoDB data
adapters persist modules, lessons, sessions, users, and scores. Presenters
format use-case results as API responses.

## System Architecture

| Component  | Technology                   | Development address               |
| ---------- | ---------------------------- | --------------------------------- |
| Web client | React 19, Vite, Tailwind CSS | `http://localhost:5173`           |
| API        | Node.js 18+, Express 5       | `http://localhost:5050`           |
| Database   | MongoDB                      | Atlas or a local MongoDB instance |

The browser application calls the Express API through
`VITE_API_URL`, which defaults to `http://localhost:5050`. The API uses
`ATLAS_URI` to connect to MongoDB and serves modules, lessons, sessions,
users, leaderboard data, custom lessons, and conversation-analysis requests.

## Team

- [Bianca Zhao](https://github.com/biancaz1): Created the User entity, built the points and streak system, implemented lesson completion flow to update database, built the leaderboard and its frontend integration, and redesigned the frontend pages.
- [Isabel Liu](https://github.com/issixe): Created Session entity, implemented StartSession and AddLesson use cases, implemented the Chain of Responsibility design pattern to validate custom lessons, set up the codebase structure and refactored code to match clean architecture, wrote initial seedData and seeding script, wrote initial frontend to backend routing.
- [Jenny Bian](https://github.com/pusheen5000000): Implemented ListModules use case and ListLessons use case, created front-end for lesson page, completion page, admin page, added seeding to backend, updated database seed to clear custom lessons, create a test user.
- [Norah Liu](https://github.com/norahliuu): Implemented the Submit Answer use case; added module weights, mood thresholds, Pip tips, and lesson-completion messages to seed data; extended Lesson and Session entities with progression, scoring, customer-mood updates, and completion logic.
- [Raymond Wu](https://github.com/carloburger): Set up Linter for code quality (Biome) and PR template, implemented GetUserProgress usecase, designed filtering pipeline (FindWorstCalls usecase) and routed it to the frontend, added frontend details for admin page.

In parternship with [**Genesys**](https://www.genesys.com) for CSC207 as part of the [Focus in Technology Leadership](https://www.technologyleadershipinitiative.com)
