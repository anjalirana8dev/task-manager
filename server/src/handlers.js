import * as db from './db.js';

const MAX_TITLE_LENGTH = 200;

// Handlers throw this for bad input or a missing task.
// The error middleware in index.js turns it into a JSON response.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) {
    throw new HttpError(400, 'id must be a positive integer');
  }
  return id;
}

function parseTitle(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new HttpError(400, 'title must be a non-empty string');
  }
  if (value.trim().length > MAX_TITLE_LENGTH) {
    throw new HttpError(400, `title must be at most ${MAX_TITLE_LENGTH} characters`);
  }
  return value.trim();
}

export function listTasks(req, res) {
  res.json(db.listTasks());
}

export function createTask(req, res) {
  const title = parseTitle(req.body?.title);
  res.status(201).json(db.createTask(title));
}

// Accepts "title", "completed", or both. Fields left out keep their value.
export function updateTask(req, res) {
  const id = parseId(req.params.id);
  const body = req.body ?? {};

  if (body.title === undefined && body.completed === undefined) {
    throw new HttpError(400, 'body must include title or completed');
  }
  if (body.completed !== undefined && typeof body.completed !== 'boolean') {
    throw new HttpError(400, 'completed must be true or false');
  }
  const title = body.title === undefined ? undefined : parseTitle(body.title);

  const task = db.getTask(id);
  if (!task) throw new HttpError(404, 'task not found');

  res.json(
    db.updateTask(id, {
      title: title ?? task.title,
      completed: body.completed ?? task.completed,
    })
  );
}

export function deleteTask(req, res) {
  const id = parseId(req.params.id);
  if (!db.deleteTask(id)) throw new HttpError(404, 'task not found');
  res.status(204).end();
}
