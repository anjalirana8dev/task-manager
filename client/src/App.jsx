import { useEffect, useState } from 'react';
import * as api from './api.js';

const FILTERS = [
  { id: 'all', label: 'All', matches: () => true, empty: 'No tasks yet. Add your first one above.' },
  { id: 'active', label: 'Active', matches: (task) => !task.completed, empty: 'Nothing left to do.' },
  { id: 'completed', label: 'Completed', matches: (task) => task.completed, empty: 'No completed tasks yet.' },
];

const today = new Date().toLocaleDateString(undefined, {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
});

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [filterId, setFilterId] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  function loadTasks() {
    setLoading(true);
    setError('');
    api
      .listTasks()
      .then(setTasks)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(loadTasks, []);

  function replaceTask(updated) {
    setTasks((current) => current.map((task) => (task.id === updated.id ? updated : task)));
  }

  async function handleAdd(event) {
    event.preventDefault();
    setError('');
    setAdding(true);
    try {
      const task = await api.createTask(title);
      setTasks((current) => [task, ...current]);
      setTitle('');
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  }

  // One click listener on the list handles every button in every row.
  // Each button names its action in data-action, and each row has its task id in data-id.
  async function handleListClick(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const id = Number(button.closest('li').dataset.id);
    const action = button.dataset.action;
    setError('');
    try {
      if (action === 'toggle') {
        const task = tasks.find((t) => t.id === id);
        replaceTask(await api.updateTask(id, { completed: !task.completed }));
      }
      if (action === 'edit') {
        setEditingId(id);
      }
      if (action === 'delete') {
        await api.deleteTask(id);
        setTasks((current) => current.filter((t) => t.id !== id));
      }
    } catch (err) {
      setError(err.message);
    }
  }

  // The edit input saves when it loses focus. Enter blurs it.
  // Escape puts the old title back first, so the blur saves nothing.
  function handleEditKeyDown(event, task) {
    if (event.key === 'Escape') event.target.value = task.title;
    if (event.key === 'Enter' || event.key === 'Escape') event.target.blur();
  }

  async function handleEditBlur(event, task) {
    const newTitle = event.target.value.trim();
    setEditingId(null);
    if (newTitle === '' || newTitle === task.title) return;

    setError('');
    try {
      replaceTask(await api.updateTask(task.id, { title: newTitle }));
    } catch (err) {
      setError(err.message);
    }
  }

  const filter = FILTERS.find((f) => f.id === filterId);
  const visibleTasks = tasks.filter(filter.matches);
  const doneCount = tasks.filter((task) => task.completed).length;
  const percentDone = tasks.length === 0 ? 0 : Math.round((doneCount / tasks.length) * 100);

  return (
    <main>
      <header>
        <p className="date">{today}</p>
        <h1>Tasks</h1>
        <p className="summary">
          {tasks.length === 0 ? 'Nothing on the list' : `${doneCount} of ${tasks.length} done`}
        </p>
        <div className="progress" role="progressbar" aria-valuenow={percentDone} aria-valuemin={0} aria-valuemax={100}>
          <div style={{ width: `${percentDone}%` }} />
        </div>
      </header>

      <form onSubmit={handleAdd}>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Add a task"
          aria-label="Task title"
          maxLength={200}
        />
        <button type="submit" disabled={adding || title.trim() === ''}>
          {adding ? 'Adding...' : 'Add'}
        </button>
      </form>

      {error && (
        <p className="error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError('')} aria-label="Dismiss error">
            ×
          </button>
        </p>
      )}

      <nav aria-label="Filter tasks">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            className={f.id === filterId ? 'active' : ''}
            aria-pressed={f.id === filterId}
            onClick={() => setFilterId(f.id)}
          >
            {f.label}
            <span className="count">{tasks.filter(f.matches).length}</span>
          </button>
        ))}
      </nav>

      {loading && <p className="status">Loading tasks...</p>}
      {!loading && visibleTasks.length === 0 && (
        <p className="status">
          {error && tasks.length === 0 ? (
            <button type="button" className="link" onClick={loadTasks}>
              Try loading again
            </button>
          ) : (
            filter.empty
          )}
        </p>
      )}

      <ul onClick={handleListClick}>
        {visibleTasks.map((task) => (
          <li key={task.id} data-id={task.id} className={task.completed ? 'completed' : ''}>
            <button
              data-action="toggle"
              className="check"
              role="checkbox"
              aria-checked={task.completed}
              aria-label={`Mark "${task.title}" as ${task.completed ? 'not done' : 'done'}`}
            >
              ✓
            </button>

            {editingId === task.id ? (
              <input
                className="edit"
                defaultValue={task.title}
                autoFocus
                maxLength={200}
                aria-label="Edit task title"
                onKeyDown={(event) => handleEditKeyDown(event, task)}
                onBlur={(event) => handleEditBlur(event, task)}
              />
            ) : (
              <span className="title">{task.title}</span>
            )}

            <button data-action="edit" className="row-action">Edit</button>
            <button data-action="delete" className="row-action danger">Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
