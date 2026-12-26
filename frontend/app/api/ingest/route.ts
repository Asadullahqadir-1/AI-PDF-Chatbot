import { storePages } from '@/lib/documents';
import { processPDF } from '@/lib/pdf';
import { getWorkspace } from '@/lib/workspace';
import { UploadedDocument } from '@/types/graphTypes';
import { NextRequest, NextResponse } from 'next/server';

// Configuration constants
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_FILE_TYPES = ['application/pdf'];

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files: File[] = [];

    for (const [key, value] of formData.entries()) {
      if (key === 'files' && value instanceof File) {
        files.push(value);
      }
    }

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 });
    }

    // Validate file count
    if (files.length > 5) {
      return NextResponse.json(
        { error: 'Too many files. Maximum 5 files allowed.' },
        { status: 400 },
      );
    }

    // Validate file types and sizes
    const invalidFiles = files.filter((file) => {
      return (
        !ALLOWED_FILE_TYPES.includes(file.type) || file.size > MAX_FILE_SIZE
      );
    });

    if (invalidFiles.length > 0) {
      return NextResponse.json(
        {
          error:
            'Only PDF files are allowed and file size must be less than 10MB',
        },
        { status: 400 },
      );
    }

    const workspace = await getWorkspace();
    const documents: UploadedDocument[] = [];
    for (const file of files) {
      try {
        const pages = await processPDF(file);
        const id = await storePages(workspace, pages);
        documents.push({ id, name: file.name });
      } catch (error) {
        console.error(`Error processing file ${file.name}:`, error);
        // Continue processing other files; errors are logged
      }
    }

    if (!documents.length) {
      return NextResponse.json(
        { error: 'No valid documents extracted from uploaded files' },
        { status: 500 },
      );
    }

    return NextResponse.json({ documents });
  } catch (error) {
    console.error('Error processing files:', error);
    return NextResponse.json(
      { error: 'Failed to process files' },
      { status: 500 },
    );
  }
}
