import { randomUUID } from 'crypto';
import { Document } from '@langchain/core/documents';
import { indexConfig } from '@/constants/graphConfigs';
import { createServerClient } from './langgraph-server';

/** Runs the ingestion graph once. Without a thread, LangGraph keeps no copy of the text afterwards. */
async function run(input: Record<string, unknown>) {
  await createServerClient().client.runs.wait(null, 'ingestion_graph', {
    input,
    config: { configurable: { ...indexConfig } },
  });
}

/** Stores the pages of one PDF and returns the number that it is stored under. */
export async function storePages(
  workspace: string,
  pages: Document[],
): Promise<string> {
  const documentId = randomUUID();
  const docs = pages.map(({ pageContent, metadata }) => ({
    pageContent,
    metadata: { ...metadata, workspace, documentId },
  }));
  await run({ docs });
  return documentId;
}

/** Deletes one PDF of this visitor, so that answers can no longer use it. */
export async function removeDocument(workspace: string, documentId: string) {
  await run({ remove: { workspace, documentId } });
}
