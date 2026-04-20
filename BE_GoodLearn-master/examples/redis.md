```typescript
import redis from './redis.js';

app.get('/user/:id', async (req, res) => {
  const key = `user:${req.params.id}`;

  // 1. check cache
  const cached = await redis.get(key);
  if (cached) {
    return res.json(JSON.parse(cached));
  }

  // 2. fetch DB
  const user = await getUserFromDB(req.params.id);

  // 3. set cache
  await redis.set(key, JSON.stringify(user), 'EX', 60); // TTL 60s

  res.json(user);
});
```