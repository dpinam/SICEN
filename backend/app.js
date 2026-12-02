const path = require('path');
const express = require('express');
const cors = require('cors');

const { notFound, errorHandler } = require('./middlewares/errorHandler');

/**
 * Aplicación Express de SICEN (sin conexión a base de datos ni puerto):
 * server.js la pone en marcha y las pruebas automatizadas la importan.
 */
const app = express();

app.disable('x-powered-by');
app.use(cors({ origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true }));
app.use(express.json({ limit: '200kb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'SICEN API', timestamp: new Date().toISOString() });
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/roles', require('./routes/roleRoutes'));
app.use('/api/centers', require('./routes/centerRoutes'));
app.use('/api/assignments', require('./routes/assignmentRoutes'));
app.use('/api/forms', require('./routes/formRoutes'));
app.use('/api/censuses', require('./routes/censusRoutes'));
app.use('/api/submissions', require('./routes/submissionRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/news', require('./routes/newsRoutes'));
app.use('/api/audit-logs', require('./routes/auditRoutes'));

// El mismo servidor publica el frontend: http://localhost:4000/ abre el inicio de sesión.
app.use(express.static(path.join(__dirname, '..', 'frontend'), { index: 'index.html' }));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
