/**
 * Keeps the uploaded PDFs in the visitor's own browser (IndexedDB), so that a source can be opened at its
 * page. The server stores only the text.
 */
const STORE = 'pdfs';

function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('pdf-chatbot', 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(
  mode: IDBTransactionMode,
  use: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await database();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction(STORE, mode);
      const request = use(transaction.objectStore(STORE));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error); // for example, the disk is full
    });
  } finally {
    db.close();
  }
}

export const saveFile = (documentId: string, file: Blob) =>
  run('readwrite', (store) => store.put(file, documentId));

export const deleteFile = (documentId: string) =>
  run('readwrite', (store) => store.delete(documentId));

/** Opens a PDF in a new tab at the given page. Returns false if this browser no longer has the file. */
export async function openFile(documentId: string, page = 1): Promise<boolean> {
  // The tab has to be opened before waiting for anything, or the browser blocks it as a pop-up
  const tab = window.open('', '_blank');
  const file = await run<Blob | undefined>('readonly', (store) =>
    store.get(documentId),
  ).catch(() => undefined);
  if (!file || !tab) {
    tab?.close();
    return false;
  }
  const pdf = new Blob([file], { type: 'application/pdf' });
  tab.location.href = `${URL.createObjectURL(pdf)}#page=${page}`;
  return true;
}
