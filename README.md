# Task Manager Take-Home

This is a small full-stack task manager built with React on the frontend and Node.js/Express on the backend. Users can add tasks, mark them complete, and delete them. Tasks are stored in a JSON file so they persist across page refreshes and server restarts.

## Tech Stack

- React + TypeScript + Vite
- Node.js + Express
- JSON file storage for simple persistence

## Approach

I kept the project intentionally small and easy to follow since the goal of the assignment is to show clean structure and working full-stack functionality.

- The frontend is a single React app that fetches tasks from the API on load and updates local state after create, toggle, and delete actions.
- The backend exposes a small REST API for task CRUD operations and handles basic validation plus persistence.
- Tasks are stored in `server/data/tasks.json`, which keeps setup simple while still meeting the persistence requirement.
- I used TypeScript on the frontend to make the task shape and component state clearer and safer.

## How to Run

1. Install dependencies:

```bash
npm install
npm --prefix client install
npm --prefix server install
```

2. Start both the frontend and backend:

```bash
npm run dev
```

3. Open the frontend in your browser:

```text
http://localhost:5173
```

The API runs on:

```text
http://localhost:3001
```

## API Endpoints

- `GET /api/tasks` - fetch all tasks
- `POST /api/tasks` - create a new task
- `PATCH /api/tasks/:id` - update a task's completion status
- `DELETE /api/tasks/:id` - delete a task

## Decisions and Trade-Offs

- I used a JSON file instead of a database to keep the project lightweight and easy to run. The trade-off is that this would not be ideal for concurrent users or large amounts of data, but it is a good fit for a small take-home.
- The UI is intentionally simple and focused on the required features instead of adding authentication, filtering, or editing. The trade-off is fewer features, but the core user flow stays clear and easy to test.
- The backend only supports updating the `completed` field because that is all the assignment requires. If this were expanded, I would likely support full task editing and move the data layer behind a small service module or database.
- I kept the frontend state management inside the main component rather than introducing a larger state library. That keeps the code easier to read for a small app, though a larger project would likely benefit from more separation.
