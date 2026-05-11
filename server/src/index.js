const express = require("express");
const cors = require("cors");
const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3001;
const DATA_FILE = path.join(__dirname, "..", "data", "tasks.json");

app.use(cors());
app.use(express.json());

async function ensureDataFile() {
  const dataDirectory = path.dirname(DATA_FILE);
  await fs.mkdir(dataDirectory, { recursive: true });

  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, "[]");
  }
}

async function readTasks() {
  await ensureDataFile();
  const fileContents = await fs.readFile(DATA_FILE, "utf-8");
  return JSON.parse(fileContents);
}

async function writeTasks(tasks) {
  await fs.writeFile(DATA_FILE, JSON.stringify(tasks, null, 2));
}

app.get("/api/tasks", async (_request, response) => {
  try {
    const tasks = await readTasks();
    response.json(tasks);
  } catch {
    response.status(500).json({ message: "Unable to load tasks." });
  }
});

app.post("/api/tasks", async (request, response) => {
  const title = request.body?.title?.trim();

  if (!title) {
    response.status(400).json({ message: "Task title is required." });
    return;
  }

  try {
    const tasks = await readTasks();
    const newTask = {
      id: crypto.randomUUID(),
      title,
      completed: false,
      createdAt: new Date().toISOString()
    };

    tasks.unshift(newTask);
    await writeTasks(tasks);

    response.status(201).json(newTask);
  } catch {
    response.status(500).json({ message: "Unable to save task." });
  }
});

app.patch("/api/tasks/:id", async (request, response) => {
  const { id } = request.params;
  const completed = request.body?.completed;

  if (typeof completed !== "boolean") {
    response.status(400).json({ message: "A completed boolean is required." });
    return;
  }

  try {
    const tasks = await readTasks();
    const taskIndex = tasks.findIndex((task) => task.id === id);

    if (taskIndex === -1) {
      response.status(404).json({ message: "Task not found." });
      return;
    }

    const updatedTask = {
      ...tasks[taskIndex],
      completed
    };

    tasks[taskIndex] = updatedTask;
    await writeTasks(tasks);

    response.json(updatedTask);
  } catch {
    response.status(500).json({ message: "Unable to update task." });
  }
});

app.delete("/api/tasks/:id", async (request, response) => {
  const { id } = request.params;

  try {
    const tasks = await readTasks();
    const remainingTasks = tasks.filter((task) => task.id !== id);

    if (remainingTasks.length === tasks.length) {
      response.status(404).json({ message: "Task not found." });
      return;
    }

    await writeTasks(remainingTasks);
    response.status(204).send();
  } catch {
    response.status(500).json({ message: "Unable to delete task." });
  }
});

app.listen(PORT, async () => {
  await ensureDataFile();
  console.log(`Task API running on http://localhost:${PORT}`);
});
