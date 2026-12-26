import { useState } from 'react';
import { deleteFile, openFile, saveFile } from '@/lib/files';
import type { TextKey } from '@/lib/texts';
import { useToast } from '@/hooks/use-toast';
import { useTexts } from './use-texts';
import { useSaved } from './use-saved';
import {
  PDFDocument,
  UploadedDocument,
  UploadProblem,
} from '@/types/graphTypes';

/** The visitor's PDFs, with functions to add and remove them. */
export function useDocuments() {
  const { toast } = useToast();
  const { t } = useTexts();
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
      if (!response.ok) {
        const reasons: Record<number, TextKey> = {
          400: 'uploadRules',
          429: 'tooManyUploads',
        };
        warn(t('uploadFailed'), t(reasons[response.status] ?? 'tryAgain'));
        return;
      }
      const data = await response.json();

      const added: UploadedDocument[] = [];
      for (const { index, ...document } of data.documents) {
        added.push(document);
        // Without a copy, questions still work and only opening a source does not
        await saveFile(document.id, files[index]).catch(console.warn);
      }
      setDocuments((old) => [...old, ...added]);
      if (data.problems.length) {
        const lines = data.problems.map(({ name, reason }: UploadProblem) =>
          t(reason, name),
        );
        warn(t('someProblems'), lines.join('\n'));
      }
    } catch (error) {
      console.error('Error uploading PDFs:', error);
      warn(t('uploadFailed'), t('tryAgain'));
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
      warn(t('notRemoved'), t('notRemovedHelp', name));
    }
  }

  async function open({ metadata }: PDFDocument) {
    const opened = await openFile(metadata.documentId ?? '', metadata.page);
    if (!opened) {
      warn(t('noCopy'), t('noCopyHelp'));
    }
  }

  return { documents, isUploading, upload, remove, open };
}
