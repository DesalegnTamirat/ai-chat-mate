type ConversationEntry = { human: string; model: string };

// >=> >=> store per-user conversation history
const userHistories = new Map<string, ConversationEntry[]>();

// >==|> Add a new conversation entry for specific user
function addConversation(
  user: string,
  humanMessage: string,
  modelResponse: string
) {
  const entry = { human: humanMessage, model: modelResponse };
  if (userHistories.has(user)) {
    userHistories.get(user)?.push(entry);
  } else {
    userHistories.set(user, [entry]);
  }
}

// >==> >==> Get formatted conversation history text for a user.
function getUserHistoryText(user: string) {
  const convos = userHistories.get(user) || [];
  const formattedHistory = convos.map(
    ({ human, model }) => `HUMAN: ${human}\n MODEL: ${model}`
  );

  return formattedHistory.join('\n\n');
}

export default { addConversation, getUserHistoryText };
