import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { User, AuthToken } from '@shopfleet/shared';

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-prod';

app.use(express.json());

// In-memory store for demo
const users = new Map<string, User & { passwordHash: string }>();

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'users', userCount: users.size });
});

// Register
app.post('/register', async (req, res) => {
  const { email, password, name } = req.body;
  
  if (users.has(email)) {
    return res.status(409).json({ error: 'Email already registered' });
  }
  
  const passwordHash = await bcrypt.hash(password, 10);
  const user: User & { passwordHash: string } = {
    id: crypto.randomUUID(),
    email,
    name,
    passwordHash,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  users.set(email, user);
  
  const { passwordHash: _, ...safeUser } = user;
  res.status(201).json(safeUser);
});

// Login
app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = users.get(email);
  
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });
  const response: AuthToken = {
    token,
    userId: user.id,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  };
  
  res.json(response);
});

// Get user profile
app.get('/profile', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing token' });
  }
  
  try {
    const payload = jwt.verify(authHeader.slice(7), JWT_SECRET) as { userId: string };
    const user = Array.from(users.values()).find(u => u.id === payload.userId);
    
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const { passwordHash: _, ...safeUser } = user;
    res.json(safeUser);
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
});

app.listen(PORT, () => {
  console.log(`👤 ShopFleet Users service running on port ${PORT}`);
});
