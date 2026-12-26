import { Document } from '@langchain/core/documents';
import type { Problem } from '@/lib/pdf';

/** One page of an uploaded PDF. */
export type PDFDocument = Document<{
  filename?: string;
  page?: number;
  documentId?: string;
}>;

/** An uploaded PDF in the list on the page. */
export interface UploadedDocument {
  id: string;
  name: string;
  /** Pages without text, which answers cannot use. */
  empty?: number[];
}

/** One message on the page. */
export interface ChatEntry {
  role: 'user' | 'assistant';
  content: string;
  sources?: PDFDocument[];
  failed?: boolean;
  /** The visitor pressed Stop. */
  stopped?: boolean;
  /** The PDFs do not hold the answer. */
  notFound?: boolean;
}

/** A chat, as it is saved in the visitor's browser. */
export interface Chat {
  id: string;
  title: string;
  messages: ChatEntry[];
  /** The same chat on the LangGraph server, which remembers it for the AI. */
  threadId?: string;
}

/** A PDF that could not be used, and why. */
export interface UploadProblem {
  name: string;
  reason: Problem;
}

export interface BaseConfiguration {
  /**
   * The vector store provider to use for retrieval.
   * @default 'supabase'
   */
  retrieverProvider?: 'supabase';

  /**
   * Additional keyword arguments to pass to the search function of the retriever for filtering.
   * @default {}
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  filterKwargs?: Record<string, any>;

  /**
   * The number of documents to retrieve.
   * @default 5
   */
  k?: number;
}

export interface AgentConfiguration extends BaseConfiguration {
  // models
  /**
   * The language model used for processing and refining queries.
   * Should be in the form: provider/model-name.
   */
  queryModel?: string;
}

export interface IndexConfiguration extends BaseConfiguration {
  /**
   * Path to a JSON file containing default documents to index.
   */
  docsFile?: string;

  /**
   * Whether to use sample documents for indexing.
   */
  useSampleDocs?: boolean;
}
