# AI PDF Chatbot

Upload PDFs and ask questions about them. The answers come from your documents, with the pages they
were found on.

## Where this comes from

This project started as a copy of
[ai-pdf-chatbot-langchain](https://github.com/mayooear/ai-pdf-chatbot-langchain) by **Mayo Oshin**, the
example for the book
[Learning LangChain](https://www.oreilly.com/library/view/learning-langchain/9781098167271/) (O'Reilly).
The overall design, the two LangGraph graphs and the first version of the chat page are his work, shared
under the MIT license.

What has changed since then is in the [commit history](../../commits/main). A summary:

- A fresh install and build work again, and formatting, code style and tests are checked on GitHub.
- The tests use a stand-in for OpenAI and Supabase, so they run without keys and cost nothing.

## How it works

```
 Browser  ──►  Next.js server  ──►  LangGraph server  ──►  OpenAI (answers and search vectors)
                                                      ──►  Supabase (stores the text of the pages)
```

1. **Ingestion graph** (`backend/src/ingestion_graph`): stores each page of a PDF with its vector.
2. **Retrieval graph** (`backend/src/retrieval_graph`): decides whether a question needs the documents,
   finds the five best pages and answers from them.
3. **Page** (`frontend`): uploads PDFs and shows the answer while it is being written.

## Set it up

You need [Node.js 22](https://nodejs.org), [Yarn 1](https://classic.yarnpkg.com),
a [Supabase](https://supabase.com) project and an [OpenAI](https://platform.openai.com) key.
**OpenAI charges for every upload and question.**

```bash
git clone https://github.com/Asadullahqadir-1/AI-PDF-Chatbot.git
cd AI-PDF-Chatbot
yarn install
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Fill in the two `.env` files:

| File            | Setting                         | What it is                                                           |
| --------------- | ------------------------------- | -------------------------------------------------------------------- |
| `backend/.env`  | `OPENAI_API_KEY`                | Your OpenAI key                                                      |
| `backend/.env`  | `SUPABASE_URL`                  | Project Settings > API in Supabase                                   |
| `backend/.env`  | `SUPABASE_SERVICE_ROLE_KEY`     | The same page. It can read and change everything, so never share it. |
| `frontend/.env` | `NEXT_PUBLIC_LANGGRAPH_API_URL` | `http://localhost:2024`                                              |
| both            | `LANGCHAIN_API_KEY`             | A [LangSmith](https://smith.langchain.com) key                       |

Supabase also needs a table called `documents` and a function called `match_documents`. See the
[LangChain guide](https://js.langchain.com/docs/integrations/vectorstores/supabase/).

## Run it

Use two terminals, then open http://localhost:3000:

```bash
yarn --cwd backend langgraph:dev
yarn --cwd frontend dev
```

## Check your changes

```bash
yarn format:check
yarn lint
yarn build
yarn test
```

## Limits

- PDFs must have real text. The app cannot read scans.
- At most five PDFs at a time, each up to 10 MB.
- The automated tests use a stand-in for the AI, so they say nothing about the quality of the answers.

## License

[MIT](LICENSE), like the original project.
