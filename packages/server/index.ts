import express from 'express';
import chatController from './controllers/chat.controller';

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.send(`home page is here`);
});

app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello world' });
});

app.post('/api/chat', chatController.sendMessage);

app.listen(port, () => {
  console.log(`running on port http://localhost:${port}`);
});
