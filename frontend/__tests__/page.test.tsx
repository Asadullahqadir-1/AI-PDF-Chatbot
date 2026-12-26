/** @jest-environment jsdom */
import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import Home from '@/app/page';
import { TextsProvider } from '@/hooks/use-texts';
import { readAnswer } from '@/lib/answer';

jest.mock('@/lib/events', () => ({ readEvents: jest.fn() }));
jest.mock('@/lib/answer', () => ({ readAnswer: jest.fn() }));

const openFile = jest.fn();
const saveFile = jest.fn();
jest.mock('@/lib/files', () => ({
  openFile: (...args: unknown[]) => openFile(...args),
  saveFile: async (...args: unknown[]) => saveFile(...args),
  deleteFile: async () => undefined,
}));

const reply = (body: unknown, ok = true, status = ok ? 200 : 500) => ({
  ok,
  status,
  body: {},
  json: async () => body,
});

const respond = jest.fn();

beforeEach(() => {
  localStorage.clear();
  Element.prototype.scrollIntoView = jest.fn();
  respond.mockReset().mockImplementation((url: string) => {
    if (url === '/api/threads') return reply({ threadId: 'thread-1' });
    if (url === '/api/ingest') {
      return reply({
        documents: [{ id: '1', name: 'a.pdf', index: 0 }],
        problems: [],
      });
    }
    return reply({});
  });
  global.fetch = jest.fn(async (...args) => respond(...args));
});

async function addPdf() {
  const file = new File(['%PDF'], 'a.pdf', { type: 'application/pdf' });
  await act(async () => {
    fireEvent.change(screen.getByLabelText('PDF files'), {
      target: { files: [file] },
    });
  });
}

async function ask(question: string) {
  fireEvent.change(screen.getByLabelText('Your question'), {
    target: { value: question },
  });
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
  });
}

it('adds a PDF, answers a question and shows the page', async () => {
  const metadata = { documentId: '1', filename: 'a.pdf', page: 2 };
  (readAnswer as jest.Mock).mockImplementation(async function* () {
    const sources = [{ metadata }, { metadata }];
    yield { content: '', sources };
    yield { content: 'It is 45 million.', sources };
  });
  render(<Home />);

  await addPdf();
  expect(screen.getByText('a.pdf')).toBeInTheDocument();

  await ask('What is the budget?');
  expect(screen.getByText('It is 45 million.')).toBeInTheDocument();

  // One button for each page, which opens the visitor's own copy there
  expect(saveFile).toHaveBeenCalledWith('1', expect.any(File));
  openFile.mockResolvedValue(true);
  const source = screen.getByRole('button', { name: 'a.pdf, page 2' });
  await act(async () => void fireEvent.click(source));
  expect(openFile).toHaveBeenCalledWith('1', 2);
});

it('shows the reason when a question fails', async () => {
  jest.spyOn(console, 'error').mockImplementation();
  render(<Home />);
  respond.mockResolvedValue(
    reply({ error: 'Is the back end running?' }, false),
  );

  await ask('Hello?');
  expect(screen.getByText(/Is the back end running\?/)).toBeInTheDocument();
});

it('keeps the part that was written when the visitor presses Stop', async () => {
  (readAnswer as jest.Mock).mockImplementation(async function* () {
    yield { content: 'It is', sources: [] };
    const { signal } = (fetch as jest.Mock).mock.lastCall[1];
    await new Promise((_, reject) =>
      signal.addEventListener('abort', () => reject(signal.reason)),
    );
  });
  render(<Home />);
  await ask('What is the budget?');
  const button = screen.getByRole('button', { name: 'Stop the answer' });
  await act(async () => void fireEvent.click(button));

  expect(screen.getByText('It is')).toBeInTheDocument();
  expect(screen.getByText('You stopped this answer.')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Ask' })).toBeInTheDocument();
});

it('says when a visitor has asked too much', async () => {
  jest.spyOn(console, 'error').mockImplementation();
  render(<Home />);
  respond.mockReturnValueOnce(reply({ threadId: 'thread-1' }));
  respond.mockReturnValueOnce(reply({}, false, 429));

  await ask('Hello?');
  expect(screen.getByText(/many questions in the last hour/)).toBeVisible();
});

it('keeps a PDF in the list when it could not be removed', async () => {
  render(<Home />);
  await addPdf();
  const button = () => screen.queryByRole('button', { name: 'Remove a.pdf' });

  respond.mockResolvedValueOnce(reply({}, false));
  await act(async () => void fireEvent.click(button()!));
  expect(button()).toBeInTheDocument();

  await act(async () => void fireEvent.click(button()!));
  expect(button()).toBeNull();
});

describe('saved chats', () => {
  beforeEach(() => {
    (readAnswer as jest.Mock).mockImplementation(async function* () {
      const metadata = { documentId: '1', filename: 'a.pdf', page: 2 };
      const sources = [{ pageContent: 'A very long page', metadata }];
      yield { content: 'It is 45 million.', sources };
    });
  });

  it('are still there after the page was closed', async () => {
    const { unmount } = render(<Home />);
    await addPdf();
    await ask('What is the budget?');
    unmount();
    expect(localStorage.getItem('chats')).not.toContain('A very long page');

    render(<Home />);
    expect(screen.getByText('a.pdf')).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: 'What is the budget?' }),
    );
    expect(screen.getByText('It is 45 million.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'New chat' }));
    expect(screen.queryByText('It is 45 million.')).toBeNull();
  });

  it('go on when the back end has forgotten them', async () => {
    render(<Home />);
    respond.mockImplementationOnce(() => reply({ threadId: 'old' }));
    respond.mockImplementationOnce(() => reply({}, false, 404));

    await ask('What is the budget?');
    expect(screen.getByText('It is 45 million.')).toBeInTheDocument();
    const last = (fetch as jest.Mock).mock.lastCall[1];
    expect(JSON.parse(last.body).threadId).toBe('thread-1');
  });

  it('are deleted on the server too', async () => {
    render(<Home />);
    await ask('What is the budget?');
    const name = 'Delete the chat What is the budget?';
    const button = screen.getByRole('button', { name });
    await act(async () => void fireEvent.click(button));

    expect(fetch).toHaveBeenLastCalledWith('/api/threads?id=thread-1', {
      method: 'DELETE',
    });
    expect(screen.queryByText('It is 45 million.')).toBeNull();
  });
});

it('can be used in Urdu, and remembers the choice', async () => {
  const page = () =>
    render(
      <TextsProvider>
        <Home />
      </TextsProvider>,
    );
  const { unmount } = page();
  fireEvent.click(screen.getByRole('button', { name: 'اردو' }));
  expect(document.documentElement).toHaveAttribute('dir', 'rtl');
  unmount();

  page();
  expect(screen.getByText('آپ کی پی ڈی ایف')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'English' }));
  expect(document.documentElement).toHaveAttribute('dir', 'ltr');
});
