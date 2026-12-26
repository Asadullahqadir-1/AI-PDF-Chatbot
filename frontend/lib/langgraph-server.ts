import { Client } from '@langchain/langgraph-sdk';
import { LangGraphBase } from './langgraph-base';

let instance: LangGraphBase | null = null;

/** The connection from the Next.js server to the LangGraph server. */
export function createServerClient(): LangGraphBase {
  if (instance) return instance;

  const apiUrl = process.env.NEXT_PUBLIC_LANGGRAPH_API_URL;
  if (!apiUrl) throw new Error('NEXT_PUBLIC_LANGGRAPH_API_URL is not set');

  // Only LangGraph Cloud needs a key. A server on your own computer does not.
  const key = process.env.LANGCHAIN_API_KEY;
  instance = new LangGraphBase(
    new Client({ apiUrl, defaultHeaders: key ? { 'X-Api-Key': key } : {} }),
  );
  return instance;
}
