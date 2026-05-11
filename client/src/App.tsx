import { FormEvent, useEffect, useState } from "react";

type Task = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3001";

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    void fetchTasks();
  }, []);

  async function fetchTasks() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_BASE_URL}/api/tasks`);
      if (!response.ok) {
        throw new Error("Could not load tasks.");
      }

      const data: Task[] = await response.json();
      setTasks(data);
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const response = await fetch(`${API_BASE_URL}/api/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ title: trimmedTitle })
      });

      if (!response.ok) {
        throw new Error("Could not add the task.");
      }

      const newTask: Task = await response.json();
      setTasks((currentTasks) => [newTask, ...currentTasks]);
      setTitle("");
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleTask(task: Task) {
    try {
      setError("");

      const response = await fetch(`${API_BASE_URL}/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ completed: !task.completed })
      });

      if (!response.ok) {
        throw new Error("Could not update the task.");
      }

      const updatedTask: Task = await response.json();
      setTasks((currentTasks) =>
        currentTasks.map((currentTask) =>
          currentTask.id === updatedTask.id ? updatedTask : currentTask
        )
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Something went wrong."
      );
    }
  }

  async function deleteTask(taskId: string) {
    try {
      setError("");

      const response = await fetch(`${API_BASE_URL}/api/tasks/${taskId}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Could not delete the task.");
      }

      setTasks((currentTasks) =>
        currentTasks.filter((currentTask) => currentTask.id !== taskId)
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Something went wrong."
      );
    }
  }

  const remainingTasks = tasks.filter((task) => !task.completed).length;

  return (
    <main className="app-shell">
      <section className="task-card">
        <div className="heading-group">
          <p className="eyebrow">Mini App Challenge</p>
          <h1>Task Manager</h1>
          <p className="subtle-text">
            Add tasks, mark them complete, and remove them when they are done.
          </p>
        </div>

        <form className="task-form" onSubmit={handleSubmit}>
          <input
            aria-label="Task title"
            className="task-input"
            disabled={submitting}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What do you need to do?"
            value={title}
          />
          <button className="primary-button" disabled={submitting} type="submit">
            {submitting ? "Adding..." : "Add Task"}
          </button>
        </form>

        <div className="task-summary">
          <span>{remainingTasks} task(s) left</span>
          <span>{tasks.length} total</span>
        </div>

        {error ? <p className="status-message error-message">{error}</p> : null}

        {loading ? <p className="status-message">Loading tasks...</p> : null}

        {!loading && tasks.length === 0 ? (
          <p className="status-message">No tasks yet. Add your first one above.</p>
        ) : null}

        {!loading && tasks.length > 0 ? (
          <ul className="task-list">
            {tasks.map((task) => (
              <li className="task-item" key={task.id}>
                <label className="task-label">
                  <input
                    checked={task.completed}
                    onChange={() => void toggleTask(task)}
                    type="checkbox"
                  />
                  <span className={task.completed ? "task-title completed" : "task-title"}>
                    {task.title}
                  </span>
                </label>
                <button
                  className="secondary-button"
                  onClick={() => void deleteTask(task.id)}
                  type="button"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </main>
  );
}

export default App;
