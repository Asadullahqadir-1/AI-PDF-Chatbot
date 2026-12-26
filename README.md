# AI PDF Chatbot

Upload PDFs and ask questions about them, in English or Urdu. Every answer shows the pages it came
from, and one press opens the PDF at that page.

![The chat page with two PDFs, two answers with their pages, and one question that the PDFs do not answer](docs/screenshot.png)

The PDFs in the picture are invented, and the answers come from the stand-in AI that is used for testing.

## Where this comes from

This project started as a copy of
[ai-pdf-chatbot-langchain](https://github.com/mayooear/ai-pdf-chatbot-langchain) by **Mayo Oshin**, the
example for the book
[Learning LangChain](https://www.oreilly.com/library/view/learning-langchain/9781098167271/) (O'Reilly).
The overall design, the two LangGraph graphs and the first version of the chat page are his work, shared
under the MIT license.

What has changed since then is in the [commit history](../../commits/main). A summary:

**New**

- A page of its own, in English and Urdu, with the list of PDFs and earlier chats next to the chat
- Press a source to open the PDF at that page
- Choose one PDF to ask about, or all of them
- A clear message when the PDFs do not hold the answer, instead of a guess
- A warning about scans, locked files and pages without text
- A Stop button, which also stops the AI, so an answer nobody reads costs nothing more
- Download a chat with its source pages
- A limit on questions and uploads for each visitor
- A ready-made setup file for Supabase

**Fixed**

- Every visitor used to get answers from everybody's PDFs. Now each browser has its own.
- Removing a PDF only hid it. Now its text is deleted.
- Pages found for earlier questions were sent again with every new question.
- Parts of an answer could get lost on a slow connection.
- The browser could reach the back end directly. Now only the Next.js server can.
- A fresh install could not be built.

**Checked on GitHub**

- Formatting, code style, build and tests. The tests use a stand-in for OpenAI and Supabase, so they
  run without keys and cost nothing.

## How it works

```
 Browser  ──►  Next.js server  ──►  LangGraph server  ──►  OpenAI (answers and search vectors)
                                                      ──►  Supabase (stores the text of the pages)
```

1. **Ingestion graph** (`backend/src/ingestion_graph`): stores each page of a PDF with its vector.
2. **Retrieval graph** (`backend/src/retrieval_graph`): decides whether a question needs the documents,
   finds the five best pages and answers from them.
3. **Page** (`frontend`): uploads PDFs and shows the answer while it is being written. The PDFs
   themselves and the list of chats stay in the visitor's browser.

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

| File            | Setting                     | What it is                                                           |
| --------------- | --------------------------- | -------------------------------------------------------------------- |
| `backend/.env`  | `OPENAI_API_KEY`            | Your OpenAI key                                                      |
| `backend/.env`  | `SUPABASE_URL`              | Project Settings > API in Supabase                                   |
| `backend/.env`  | `SUPABASE_SERVICE_ROLE_KEY` | The same page. It can read and change everything, so never share it. |
| `frontend/.env` | `LANGGRAPH_API_URL`         | `http://localhost:2024`                                              |

The lines that start with `#` are optional.

Then open the SQL Editor in Supabase, paste [`supabase/setup.sql`](supabase/setup.sql) and press **Run**.
It creates the table and the search function.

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

- PDFs must have real text. The app says so when a PDF, or some of its pages, is only a scan.
- At most five PDFs at a time, each up to 10 MB.
- There are no accounts. A visitor is known by a cookie, so another browser starts empty, and clearing
  the cookies means losing the PDFs.
- One visitor can ask 30 questions and add 20 PDFs an hour (`QUESTIONS_PER_HOUR` and `UPLOADS_PER_HOUR` in `frontend/.env`). The server keeps the
  count in its memory, so a restart begins again, and several servers count separately. It slows down
  misuse, but only a monthly budget in your OpenAI account really limits what you pay.
- The automated tests use a stand-in for the AI, so they say nothing about the quality of the answers.

## License

[MIT](LICENSE), like the original project.
