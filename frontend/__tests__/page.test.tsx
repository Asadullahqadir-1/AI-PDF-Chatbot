/** @jest-environment jsdom */
import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import Home from '@/app/page';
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

const reply = (body: unknown, ok = true) => ({
  ok,
  body: {},
  json: async () => body,
});

const respond = jest.fn();

beforeEach(() => {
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
  expect(screen.getByText('Is the back end running?')).toBeInTheDocument();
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
