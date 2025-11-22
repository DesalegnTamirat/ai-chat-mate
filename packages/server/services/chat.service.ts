import dotenv from 'dotenv';
import OpenAI from 'openai';
import modelService from './model.service';
import conversationRepository from '../repositories/chatMemory.repository';

dotenv.config();

type CustomError = Error & { status: number };

// >=> Define a strong System Prompt
// This dictates the "Productive" personality.
const SYSTEM_PROMPT = `
You are a high-efficiency AI assistant. 
RULES:
1. Be direct. Do not use filler phrases like "Here is the solution" or "I hope this helps."
2. For code, provide the code block immediately with brief comments explaining the logic.
3. For explanations, use bullet points and bold text for readability.
4. If the answer is short, keep it short. If it requires depth, provide depth without fluff.
5. Maintain context of the previous conversation.
`;

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
});

const chatService = {
  async sendMessage(user: string, prompt: string) {
    // >==|> Construct input combining past history
    const historyText = conversationRepository.getUserHistoryText(user);
    const input =
      SYSTEM_PROMPT +
      (historyText
        ? `This are the previous conversations: ${historyText}`
        : '') +
      `Now user asked this : ${prompt}`;

    let model = modelService.getCurrentModel();
    console.log('🧠 Using model:', model);

    try {
      const response = await client.responses.create({
        model,
        input,
        temperature: 0.2,
        max_output_tokens: 1024,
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
