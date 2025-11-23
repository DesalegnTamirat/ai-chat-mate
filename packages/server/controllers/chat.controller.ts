import z from 'zod';
import chatService from '../services/chat.service';
import type { Request, Response } from 'express';

const chatSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(1, 'Prompt is required.')
    .max(500, 'Prompt is too long (max 500 characters)'),
  user: z.string().trim().min(1, 'User is required'),
});

const chatController = {
  async sendMessage(req: Request, res: Response) {
    const parseResult = chatSchema.safeParse(req.body);
    if (!parseResult.success) {
      console.log("zod error:", parseResult.error.issues)
      return res.status(400).json(parseResult.error.issues);
    }

    const { prompt, user } = req.body;
    const { error, answer } = await chatService.sendMessage(user, prompt);
    if (error) return res.status(500).json({ message: error });

    return res.json({ message: answer });
  },
};

export default chatController;
