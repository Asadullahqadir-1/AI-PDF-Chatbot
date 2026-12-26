import { NextResponse } from 'next/server';
import { createThread, deleteThread, ownsThread } from '@/lib/threads';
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

/** DELETE /api/threads?id=... */
export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Which chat?' }, { status: 400 });
  }
  try {
    // A chat of somebody else gets the same reply as one that is already gone
    if (await ownsThread(await getWorkspace(), id)) await deleteThread(id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error('Error deleting a chat:', error);
    return NextResponse.json(
      { error: 'The chat could not be deleted. Please try again.' },
      { status: 500 },
    );
  }
}
