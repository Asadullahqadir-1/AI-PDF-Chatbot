import { useTexts } from '@/hooks/use-texts';
import { UploadedDocument } from '@/types/graphTypes';

interface DocumentPickerProps {
  documents: UploadedDocument[];
  chosen?: string;
  onChoose: (documentId?: string) => void;
}

/** Limits the questions to one PDF. With fewer than two PDFs there is nothing to choose. */
export function DocumentPicker({
  documents,
  chosen,
  onChoose,
}: DocumentPickerProps) {
  const { t } = useTexts();
  if (documents.length < 2) return null;
  return (
    <label className="mb-2 flex items-center gap-2 text-sm">
      <span className="shrink-0">{t('searchIn')}</span>
      <select
        className="min-h-9 min-w-0 max-w-xs rounded-md border bg-card px-2"
        value={chosen ?? ''}
        onChange={(event) => onChoose(event.target.value || undefined)}
      >
        <option value="">{t('allPdfs')}</option>
        {documents.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}
