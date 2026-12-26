import { createServerClient } from './langgraph-server';

/** Starts a chat that belongs to this visitor. */
export async function createThread(workspace: string): Promise<string> {
  const { client } = createServerClient();
  return (await client.threads.create({ metadata: { workspace } })).thread_id;
}

/** Whether the chat exists and belongs to this visitor. */
export async function ownsThread(workspace: string, threadId: string) {
  try {
    const { client } = createServerClient();
    const { metadata } = await client.threads.get(threadId);
    return metadata?.workspace === workspace;
  } catch (error) {
    if ((error as { status?: number }).status === 404) return false;
    throw error;
  }
}
