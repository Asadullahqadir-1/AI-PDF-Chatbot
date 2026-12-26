import { cookies } from 'next/headers';
import { randomUUID } from 'crypto';

const COOKIE = 'workspace';
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/**
 * The secret number of this visitor's browser. Every page, search and chat is stored with it, so that
 * nobody gets answers from somebody else's PDFs. Scripts on the page cannot read it (httpOnly).
 */
export async function getWorkspace(): Promise<string> {
  const store = await cookies();
  const known = store.get(COOKIE)?.value;
  if (known && UUID.test(known)) return known;

  const workspace = randomUUID();
  store.set(COOKIE, workspace, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 365,
  });
  return workspace;
}
