import express from 'express';
import dotenv from 'dotenv';
import OpenAI from 'openai';
import models from './models';
import { getCurrentModel, rotateModel } from './modelManager';

dotenv.config();

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
});
const app = express();
const port = process.env.PORT || 3000;
const apiKey = process.env.OPENAI_API_KEY;

app.use(express.json());

app.get('/', (req, res) => {
  res.send(`home page is here. api key`);
});

app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello world' });
});

app.post('/api/chat', async (req, res) => {
  const { prompt } = req.body;

  let model = getCurrentModel();
  console.log('🧠 Using model:', model);
  try {
    const response = await client.responses.create({
      model,
      input: prompt,
      temperature: 0.2,
      max_output_tokens: 100,
    });
    res.json({ message: response.output_text });
  } catch (err) {
    console.log('❌ Error using model:', model);
    console.log('❗ Reason:', (err as Error).message);

    rotateModel();

    return res.status(429).json({
      error: 'Model rate-limited or failed. Switched to next model.',
    });
  }
});

app.listen(port, () => {
  console.log(`running on port http://localhost:${port}`);
});
