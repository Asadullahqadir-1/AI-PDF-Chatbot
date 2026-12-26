import { useRef } from 'react';
import { FileText, Loader2, Plus, X } from 'lucide-react';
import { LanguageButton } from '@/components/language-button';
import { Button } from '@/components/ui/button';
import { useTexts } from '@/hooks/use-texts';
import { UploadedDocument } from '@/types/graphTypes';

interface DocumentShelfProps {
  documents: UploadedDocument[];
  isUploading: boolean;
  onUpload: (files: File[]) => void;
  onRemove: (document: UploadedDocument) => void;
}

const pageList = (pages: number[]) =>
  pages.slice(0, 5).join(', ') + (pages.length > 5 ? '…' : '');

/** The list of uploaded PDFs. */
export function DocumentShelf({
  documents,
  isUploading,
  onUpload,
  onRemove,
}: DocumentShelfProps) {
  const { t } = useTexts();
  const picker = useRef<HTMLInputElement>(null);

  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-semibold">{t('yourPdfs')}</h2>
        <LanguageButton />
      </div>
      <ul className="mb-3 space-y-1">
        {documents.map((document) => (
          <li
            key={document.id}
            className="flex items-center gap-2 rounded-md bg-card py-1 pe-1 ps-3"
          >
            <FileText className="size-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1">
              <span
                dir="auto"
                className="block truncate text-start"
                title={document.name}
              >
                {document.name}
              </span>
              {document.empty?.length ? (
                <span className="block text-sm text-destructive">
                  {t('noText', pageList(document.empty))}
                </span>
              ) : null}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="size-9"
              aria-label={t('remove', document.name)}
              onClick={() => onRemove(document)}
            >
              <X />
            </Button>
          </li>
        ))}
      </ul>
      <input
        ref={picker}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        hidden
        aria-label={t('pdfFiles')}
        onChange={(event) => {
          onUpload(Array.from(event.target.files ?? []));
          event.target.value = ''; // so that the same file can be chosen again
        }}
      />
      <Button
        className="w-full"
        disabled={isUploading}
        onClick={() => picker.current?.click()}
      >
        {isUploading ? <Loader2 className="animate-spin" /> : <Plus />}
        {t(isUploading ? 'reading' : 'addPdf')}
      </Button>
    </section>
  );
}
