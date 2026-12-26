import { NextResponse } from 'next/server';
import { createThread } from '@/lib/threads';
import { getWorkspace } from '@/lib/workspace';

/** Starts a new chat. The browser never talks to the LangGraph server itself. */
export async function POST() {
  try {
    const threadId = await createThread(await getWorkspace());
    return NextResponse.json({ threadId });
  } catch (error) {
    console.error('Error starting a chat:', error);
    return NextResponse.json(
      { error: 'The chat could not be started. Is the back end running?' },
      { status: 500 },
    );
  }
}
