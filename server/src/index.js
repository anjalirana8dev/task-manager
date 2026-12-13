import path from 'node:path';
import express from 'express';
import { PORT } from './config.js';
import routes from './routes.js';

const app = express();
app.use(express.json());
app.use(routes);

// Serve the built React client when it exists, so one process runs the whole app.
app.use(express.static(path.join(import.meta.dirname, '../../client/dist')));

app.use((req, res) => {
  res.status(404).json({ error: 'route not found' });
});

// Every error from every route ends up here, so a failed request cannot crash the process.
// Express needs all four arguments to treat this as an error handler.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'request body must be valid JSON' });
  }
  if (err.status) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'internal server error' });
});

app.listen(PORT, () => console.log(`task-manager API listening on http://localhost:${PORT}`));
