// SQLite access. Uses node:sqlite, which ships with Node 22.5+.
import { DatabaseSync } from 'node:sqlite';
import { DB_PATH } from './config.js';

const db = new DatabaseSync(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    title      TEXT NOT NULL,
    completed  INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);

const listStmt = db.prepare('SELECT * FROM tasks ORDER BY id DESC');
const getStmt = db.prepare('SELECT * FROM tasks WHERE id = ?');
const insertStmt = db.prepare('INSERT INTO tasks (title) VALUES (?) RETURNING *');
const updateStmt = db.prepare('UPDATE tasks SET title = ?, completed = ? WHERE id = ? RETURNING *');
const deleteStmt = db.prepare('DELETE FROM tasks WHERE id = ?');

// SQLite has no boolean type, so "completed" is stored as 0 or 1.
function toTask(row) {
  return {
    id: row.id,
    title: row.title,
    completed: row.completed === 1,
    createdAt: row.created_at,
  };
}

export function listTasks() {
  return listStmt.all().map(toTask);
}

export function getTask(id) {
  const row = getStmt.get(id);
  return row ? toTask(row) : null;
}

export function createTask(title) {
  return toTask(insertStmt.get(title));
}

export function updateTask(id, { title, completed }) {
  return toTask(updateStmt.get(title, completed ? 1 : 0, id));
}

// Returns true when a row was deleted.
export function deleteTask(id) {
  return deleteStmt.run(id).changes > 0;
}
