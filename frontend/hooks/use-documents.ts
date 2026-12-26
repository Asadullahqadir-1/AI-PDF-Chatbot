import { useState } from 'react';
import { deleteFile, openFile, saveFile } from '@/lib/files';
import { useToast } from '@/hooks/use-toast';
import { useSaved } from './use-saved';
import {
  PDFDocument,
  UploadedDocument,
  UploadProblem,
} from '@/types/graphTypes';

const PROBLEMS = {
  locked: 'it needs a password',
  unreadable: 'it is damaged or not a real PDF',
  scan: 'it is a scan or a photo, without text that can be read',
  notSaved: 'it could not be saved. Are the back end and Supabase running?',
};

/** The visitor's PDFs, with functions to add and remove them. */
export function useDocuments() {
  const { toast } = useToast();
  const [documents, setDocuments] = useSaved<UploadedDocument[]>(
    'documents',
    [],
  );
  const [isUploading, setIsUploading] = useState(false);

  const warn = (title: string, description: string) =>
    toast({ title, description, variant: 'destructive' });

  async function upload(files: File[]) {
    if (!files.length || isUploading) return;
    setIsUploading(true);
    try {
      const body = new FormData();
      files.forEach((file) => body.append('files', file));
      const response = await fetch('/api/ingest', { method: 'POST', body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      const added: UploadedDocument[] = [];
      for (const { index, ...document } of data.documents) {
        added.push(document);
        // Without a copy, questions still work and only opening a source does not
        await saveFile(document.id, files[index]).catch(console.warn);
      }
      setDocuments((old) => [...old, ...added]);
      if (data.problems.length) {
        const lines = data.problems.map(
          ({ name, reason }: UploadProblem) => `${name}: ${PROBLEMS[reason]}`,
        );
        warn('Some PDFs could not be used', lines.join('\n'));
      }
    } catch (error) {
      console.error('Error uploading PDFs:', error);
      warn(
        'Upload failed',
        error instanceof Error ? error.message : 'Please try again.',
      );
    } finally {
      setIsUploading(false);
    }
  }

  async function remove({ id, name }: UploadedDocument) {
    const response = await fetch(`/api/documents?id=${id}`, {
      method: 'DELETE',
    }).catch(() => null);
    if (response?.ok) {
      setDocuments((old) => old.filter((document) => document.id !== id));
      await deleteFile(id).catch(console.warn);
    } else {
      warn('Not removed', `${name} is still being used. Please try again.`);
    }
  }

  async function open({ metadata }: PDFDocument) {
    const opened = await openFile(metadata.documentId ?? '', metadata.page);
    if (!opened) {
      warn('PDF not found', 'This browser no longer has a copy of that PDF.');
    }
  }

  return { documents, isUploading, upload, remove, open };
}
