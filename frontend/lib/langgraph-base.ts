import { Client, Metadata, Thread } from '@langchain/langgraph-sdk';

export class LangGraphBase {
  constructor(readonly client: Client) {}

  /** Creates a new thread with optional metadata */
  async createThread(metadata?: Metadata): Promise<Thread> {
    return this.client.threads.create({ metadata });
  }
}
