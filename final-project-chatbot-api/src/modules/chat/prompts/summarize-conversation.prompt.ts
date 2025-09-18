import { PromptTemplate } from '@langchain/core/prompts';

export const summarizeConversationPrompt = PromptTemplate.fromTemplate(`
Summarize the conversation building upon existing history.

**Previous Summary:**
{previous_summary}

**New Conversation:**
{conversation}

**Summary:**
- Topics: [key topics discussed]
- Intent: [user's main goal]
- Status: [resolved/ongoing/needs follow-up]
- Context: [important details for future reference]

Keep it brief and focused.
`);
