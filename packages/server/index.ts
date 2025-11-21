import express from 'express';
import z from 'zod';
import chatService from './services/chat.service';
import conversationRepository from './repositories/chatMemory.repository';

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.send(`home page is here`);
});

app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello world' });
});

const chatSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(1, 'Prompt is required.')
    .max(200, 'Prompt is too long (max 200 characters)'),
  user: z.string().trim().min(1, 'User is required'),
});

app.post('/api/chat', async (req, res) => {
  const parseResult = chatSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json(parseResult.error.issues);
  }

  const { prompt, user } = req.body;
  const { error, answer } = await chatService.sendMessage(user, prompt);
  if (error) return res.status(500).json({ error: error });

  return res.json({ message: answer });
});

app.listen(port, () => {
  console.log(`running on port http://localhost:${port}`);
});
