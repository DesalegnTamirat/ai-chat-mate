import express from 'express';
import chatController from './controllers/chat.controller';

const router = express.Router();

router.get('/', (req, res) => {
  res.send(`home page is here`);
});
router.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello world' });
});

router.post('/api/chat', chatController.sendMessage);

export default router;
