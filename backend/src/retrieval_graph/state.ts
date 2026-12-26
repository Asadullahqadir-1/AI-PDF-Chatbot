import { Annotation, MessagesAnnotation } from '@langchain/langgraph';
import { Document } from '@langchain/core/documents';

/** What the retrieval graph remembers during a chat. */
export const AgentStateAnnotation = Annotation.Root({
  ...MessagesAnnotation.spec,
  query: Annotation<string>(),
  route: Annotation<string>(),
  /** The pages found for the current question. The next question replaces them. */
  documents: Annotation<Document[]>(),
});
