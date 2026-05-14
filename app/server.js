import express from 'express';
import session from 'express-session';
import cookieParser from 'cookie-parser';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import authRoutes from './routes/auth.js';
import agentsRoutes from './routes/agents.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', join(__dirname, 'views'));

app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'changeme-use-a-real-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 60 * 60 * 1000 }
}));

app.use('/', authRoutes);
app.use('/agents', agentsRoutes);

app.get('/', (req, res) => {
  if (req.session.user) {
    return res.redirect('/profile');
  }
  res.render('login');
});

app.listen(PORT, () => {
  console.log(`Auth demo running at http://localhost:${PORT}`);
});
