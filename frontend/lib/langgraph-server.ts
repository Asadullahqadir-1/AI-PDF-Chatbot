import { Client } from '@langchain/langgraph-sdk';

let instance: { client: Client } | null = null;

/** The connection from the Next.js server to the LangGraph server. The browser never gets this address. */
export function createServerClient() {
  if (instance) return instance;

  const apiUrl = process.env.LANGGRAPH_API_URL;
  if (!apiUrl) throw new Error('LANGGRAPH_API_URL is not set');

  // Only LangGraph Cloud needs a key. A server on your own computer does not.
  const key = process.env.LANGCHAIN_API_KEY;
  instance = {
    client: new Client({
      apiUrl,
      defaultHeaders: key ? { 'X-Api-Key': key } : {},
    }),
  };
  return instance;
}
