import express from 'express';
import dotenv from 'dotenv';
import OpenAI from 'openai';
import z from 'zod';
import { getCurrentModel, rotateModel } from './modelManager';
import { addConversation, getUserHistoryText } from './chatMemory';

dotenv.config();

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
});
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

  // >==|> Construct input combining past history
  const historyText = getUserHistoryText(user);
  const input = historyText
    ? `You are a helpful assistant.\nContinue the conversation:\n\n${historyText}\n\nHUMAN: ${prompt}\nASSISTANT:`
    : `You are a helpful assistant.\nHUMAN: ${prompt}\nASSISTANT:`;

  let model = getCurrentModel();
  console.log('🧠 Using model:', model);
  try {
    const response = await client.responses.create({
      model,
      input,
      temperature: 0.2,
      max_output_tokens: 100,
    });

    const answer = response.output_text;

    // >==> Save both user prompt and model response
    addConversation(user, prompt, answer);

    res.json({ message: answer });
  } catch (error) {
    type CustomError = Error & { status: number };
    const err = error as CustomError;

    // => Rotate to next model
    if (err.status === 429) {
      console.log('❌ Error using model:', model);
      console.log('❗ Reason:', (err as Error).message);
      rotateModel();
      return res.status(429).json({
        error: 'Model rate-limited or failed. Switched to next model.',
      });
    }

    console.log(err.message);
    res.status(500).json({ error: 'Failed to generate a response.' });
  }
});

app.listen(port, () => {
  console.log(`running on port http://localhost:${port}`);
});
