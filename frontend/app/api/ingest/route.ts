import { storePages } from '@/lib/documents';
import { takeTurn, tooMany } from '@/lib/limits';
import { problemOf, processPDF } from '@/lib/pdf';
import { getWorkspace } from '@/lib/workspace';
import { UploadedDocument, UploadProblem } from '@/types/graphTypes';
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

    const wait = takeTurn('UPLOADS_PER_HOUR', request, files.length);
    if (wait) return tooMany(wait);

    const workspace = await getWorkspace();
    // `index` tells the page which of its files this is, because two files can have the same name
    const documents: (UploadedDocument & { index: number })[] = [];
    const problems: UploadProblem[] = [];
    for (const [index, file] of files.entries()) {
      const { name } = file;
      let pdf;
      try {
        pdf = await processPDF(file);
      } catch (error) {
        // One bad file must not stop the others, but the visitor has to know about it
        problems.push({ name, reason: problemOf(error) });
        continue;
      }
      if (!pdf.pages.length) {
        problems.push({ name, reason: 'scan' });
        continue;
      }
      try {
        const id = await storePages(workspace, pdf.pages);
        documents.push({ id, name, index, empty: pdf.empty });
      } catch (error) {
        console.error(`Error storing ${name}:`, error);
        problems.push({ name, reason: 'notSaved' });
      }
    }

    return NextResponse.json({ documents, problems });
  } catch (error) {
    console.error('Error processing files:', error);
    return NextResponse.json(
      { error: 'Failed to process files' },
      { status: 500 },
    );
  }
}
