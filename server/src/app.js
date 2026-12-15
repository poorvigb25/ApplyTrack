const fs = require('fs');
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const routes = require('./routes');
const originCheck = require('./middleware/origin');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: { directives: { 'upgrade-insecure-requests': null } } }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

app.use('/api/v1', originCheck, routes);
app.use('/api', notFound);

// Same-origin production: serve the built client when it exists.
const dist = path.join(__dirname, '../../client/dist');
if (fs.existsSync(path.join(dist, 'index.html'))) {
  app.use(express.static(dist));
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;
