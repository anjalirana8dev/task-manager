// Calls to the tasks API. Each function returns the parsed response
// or throws an Error with the message the server sent.

async function request(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
  });

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error || `Request failed with status ${response.status}`);
  }
  return data;
}

export function listTasks() {
  return request('/tasks');
}

export function createTask(title) {
  return request('/tasks', { method: 'POST', body: JSON.stringify({ title }) });
}

export function updateTask(id, changes) {
  return request(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(changes) });
}

export function deleteTask(id) {
  return request(`/tasks/${id}`, { method: 'DELETE' });
}
