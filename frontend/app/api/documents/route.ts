import { NextResponse } from 'next/server';
import { removeDocument } from '@/lib/documents';
import { getWorkspace } from '@/lib/workspace';

/** DELETE /api/documents?id=... */
export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Which PDF?' }, { status: 400 });
  }
  try {
    await removeDocument(await getWorkspace(), id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error('Error removing a PDF:', error);
    return NextResponse.json(
      { error: 'The PDF could not be removed. Please try again.' },
      { status: 500 },
    );
  }
}
