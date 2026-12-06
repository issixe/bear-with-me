# Bear With Me
## Team Information
### Team Members
- Bianca Zhao
- Isabel Liu
- Jenny Bian
- Norah Liu
- Raymond Wu

---
## Project Description
### Domain
Our project lies in the education domain. Specifically, it acts as a training platform for call center agents to improve on their ability to handle high-conflict calls by practicing with dynamic conversation lessons, as well as providing managers with the ability to upload custom lessons.

---
## User Stories
### User Story 1
As a call center agent, I want lessons to be grouped by topic so that I can find what I need easily.
### User Story 2
As a call center agent, I want to have a dynamic lesson that cahnges based on how well I am doing.
### User Story 3
As a call center agent, I want encouragement to keep on revisiting this app, such as a streak system and a leaderboard.
### User Story 4
As a call center manager, I want to be able to upload a collection of past calls so that I can easily find the worst ones.
### User Story 5
As a call center manager, I want to be able to upload my own custom lessons for agents to complete.

---
## Use Cases
### Use Case 1: List Modules
**Primary actor:** User opening the program

**Preconditions:**
- The user is logged in
- There are existing modules in the database

**Trigger:** The user opens the program

**Success outcome:** Modules in the database are listed on the screen

**Main success scenario:**
1. The user opens the program
2. The system finds all modules in the database
3. The system displays modules on the user screen

**Extensions:**
2a. There are no modules in the database
- The screen does not display any modules.
2b. The program is not connected to the database
- The screen shows that there is a connection error

### Use Case 2: List Lessons
**Primary actor:** User clicking on a module

**Preconditions:**
- The user is logged in
- There are existing modules in the database

**Trigger:** The user clicks on a specific module

**Success outcome:** Lessons associated with the module are listed in a dropdown under the module

**Main success scenario:**
1. The user clicks on a specific module
2. The system finds all lessons associated with the module
3. The system displays the lessons in a dropdown under the module

**Extensions:**
2a. There are no lessons associated with the module
- The dropdown informs the user that there are no lessons
2b. The program is not connected to the database
- The screen shows that there is a connection error

### Use Case 3: Start Session
**Primary actor:** User clicking on a lesson

**Preconditions:**
- The user is logged in
- The lesson is in the database

**Trigger:** The user clicks on a specific lesson

**Success outcome:** A new page is loaded with the starting stage of the lesson

**Main success scenario:**
1. The user clicks on a specific lesson
2. The system checks that the user and lesson exist
3. The system finds the details of the initial stage of the lesson
4. The system displays the initial stage on the screen

**Extensions:**
2a. The user does not exist
- The screen shows there is an error
2b. The lesson does not exist
- The screen shows there is an error

### Use Case 4: Submit Answer
**Primary actor:**

**Preconditions:**

**Trigger:** 

**Success outcome:**

**Main success scenario:**

**Extensions:**

### Use Case 5: Complete Lesson
**Primary actor:**

**Preconditions:**

**Trigger:** 

**Success outcome:**

**Main success scenario:**

**Extensions:**

### Use Case 6: Get User Progress
**Primary actor:**

**Preconditions:**

**Trigger:** 

**Success outcome:**

**Main success scenario:**

**Extensions:**

### Use Case 7: Reset Streak
**Primary actor:**

**Preconditions:**

**Trigger:** 

**Success outcome:**

**Main success scenario:**

**Extensions:**

### Use Case 8: Get Leaderboard
**Primary actor:**

**Preconditions:**

**Trigger:** 

**Success outcome:**

**Main success scenario:**

**Extensions:**

### Use Case 9: List Users
**Primary actor:**

**Preconditions:**

**Trigger:** 

**Success outcome:**

**Main success scenario:**

**Extensions:**

### Use Case 10: Find Worst Calls
**Primary actor:**

**Preconditions:**

**Trigger:** 

**Success outcome:**

**Main success scenario:**

**Extensions:**

### Use Case 11: Add Lesson
**Primary actor:** User uploading a custom lesson

**Preconditions:**
- The user is logged in
- The intended lesson to upload is of the right format
- The intended lesson to upload is not already in the database

**Trigger:** User uploads the custom lesson and submits it

**Success outcome:** The custom lesson is added to the "Custom Lessons" module in the database

**Main success scenario:**
1. The user clicks upload custom lesson and picks the desired lesson
2. The system adds the lesson to the database
3. The system displays a success message

**Extensions:**
2a. The lesson is not of the right format
- The system displays an error message and does not add the lesson to the database
2a. The lessonId is already in the database
- The system displays an error message and does not add the lesson to the database

---
## Minimal Viable Product (MVP)
| Team Member | MVP Use Case |
|-------------|--------------|
| Bianca | Use Cases 5, 7, 8 and 9|
| Isabel | Use Cases 3 and 11 |
| Jenny | Use Cases 1 and 2 |
| Norah | Use Case 4 |
| Raymond | Use Cases 6 and 10 |

---
## Entities
### Entity 1
**Name:** Lesson

**Instance variables:**
- lessonId
- title
- moduleId
- startingStage
- stages

**Relevant methods:**
- getStage(stageId)
- getNextStage(stageId)
- getCustomerResponses(stageId, mood)
- getUserResponses(stageId)
- getAnswer(stageId, answerId)
- getPipWords(stageId)

### Entity 2
**Name:** Module

**Instance variables:**
- moduleId
- title
- description
- lessons
- weights

**Relevant methods:**
- getLessonIds()
- addLesson(lessonId)
- removeLesson(lessonId)

### Entity 3
**Name:** Session

**Instance variables:**
- id
- userId
- lessonId
- stage
- customerMood
- cScore
- answerHistory
- status

**Relevant methods:**
- updateCScore(earnedScore)
- setStage(stage)
- endSession(status)
- updateCustoemrMood(moodThreshold)
- updateStage(nextStage)
- updateCompletionStatus()

### Entity 4
**Name:** User

**Instance variables:**
- userId
- username
- totalPoints
- completedLessonsIds
- streak
- lastActivity
- lessonScores
- pointsWeekStart

**Relevant methods:**
- resetStreak(date)
- recordLessonCompletion(sessionId, lessonId, sessionScore, date)

---
## API Usage
**API Name:** MongoDB Query API
**Documentation:** [Link](https://www.mongodb.com/docs/manual/query-api/)
**How it is used in the program:**
The program uses the MongoDB Atlas database to store lessons, modules, sessions, and users. The database is accessed using the API, so evidence of successful use of this API can be found in the data access objects.

---
## How to Run
**Prerequisites:** Git, Node.js 18+, npm, and a MongoDB Atlas connection string (or local MongoDB).

```bash
git clone https://github.com/issixe/call-stack.git
cd call-stack

# install dependencies
cd mern/client && npm install
cd ../server && npm install

# configure backend environment
cd ../..
cp .env.example mern/server/config.env
```

Edit `mern/server/config.env`:

```env
ATLAS_URI=mongodb+srv://<username>:<password>@<cluster>.<projectId>.mongodb.net/employees?retryWrites=true&w=majority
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

**Seed example content** (clears existing `modules` and `lessons` in `bear_db`):

```bash
cd mern/server
npm run seed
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

---
## Notes
Sample files for testing the FindWorstCalls use case and AddLesson use case can be found under the ``sample_uploads`` folder.