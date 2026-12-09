import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [summary, setSummary] = useState("");
  const [loadingSummary, setLoadingSummary] = useState(false);

  function loadTasks() {
    fetch(`${API_URL}/tasks`)
      .then((res) => {
        if (!res.ok) throw new Error(`Server returned ${res.status}`);
        return res.json();
      })
      .then(setTasks)
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function addTask(event) {
    event.preventDefault();
    if (!title.trim()) return;

    const res = await fetch(`${API_URL}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });

    if (!res.ok) {
      setError(`Could not add task (${res.status})`);
      return;
    }

    setTitle("");
    setError("");
    loadTasks();
  }

  async function toggleTask(task) {
    const res = await fetch(`${API_URL}/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: !task.done }),
    });

    if (!res.ok) {
      setError(`Could not update task (${res.status})`);
      return;
    }

    setError("");
    loadTasks();
  }

  async function deleteTask(id) {
    const res = await fetch(`${API_URL}/tasks/${id}`, { method: "DELETE" });

    if (!res.ok) {
      setError(`Could not delete task (${res.status})`);
      return;
    }

    setError("");
    loadTasks();
  }

  async function getSummary() {
  setLoadingSummary(true);
  try {
    const res = await fetch(`${API_URL}/tasks/summary`);
    if (!res.ok) throw new Error(`Server returned ${res.status}`);
    const data = await res.json();
    setSummary(data.summary);
  } catch (err) {
    setError(err.message);
  } finally {
    setLoadingSummary(false);
  }
  }

  return (
    <main style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>TaskFlow</h1>

      <form onSubmit={addTask}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New task"
        />
        <button type="submit">Add</button>
      </form>

      {error && <p style={{ color: "red" }}>Error: {error}</p>}
      
      <button onClick={getSummary} disabled={loadingSummary}>
        {loadingSummary ? "Summarising..." : "Summarise tasks"}
      </button>
      {summary && <p>{summary}</p>}

      <ul>
        {tasks.map((task) => (
          <li key={task.id}>
            <input
              type="checkbox"
              checked={task.done}
              onChange={() => toggleTask(task)}
            />{" "}
            {task.title}{" "}
            <button onClick={() => deleteTask(task.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default App;