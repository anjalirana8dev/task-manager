// All settings come from environment variables, with defaults for local use.
export const PORT = Number(process.env.PORT) || 3000;
export const DB_PATH = process.env.DB_PATH || 'tasks.db';
