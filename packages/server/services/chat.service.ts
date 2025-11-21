import dotenv from 'dotenv';
import OpenAI from 'openai';
import modelService from './model.service';
import conversationRepository from '../repositories/chatMemory.repository';

dotenv.config();

type CustomError = Error & { status: number };
const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
});

const chatService = {
  async sendMessage(user: string, prompt: string) {
    // >==|> Construct input combining past history
    const historyText = conversationRepository.getUserHistoryText(user);
    const input = historyText
      ? `You are a helpful assistant.\nContinue the conversation:\n\n${historyText}\n\nHUMAN: ${prompt}\nASSISTANT:`
      : `You are a helpful assistant.\nHUMAN: ${prompt}\nASSISTANT:`;

    let model = modelService.getCurrentModel();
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
      conversationRepository.addConversation(user, prompt, answer);
      return { answer };
    } catch (error) {
      const err = error as CustomError;
      // => Rotate to next model
      if (err.status === 429) {
        console.log('❌ Error using model:', model);
        console.log('❗ Reason:', (err as Error).message);
        modelService.rotateModel();
        return {
          error: 'Model rate-limited or failed. Switched to next model.',
        };
      }

      console.log(err.message);
      return { error: 'Failed to generate a response.' };
    }
  },
};

export default chatService;
