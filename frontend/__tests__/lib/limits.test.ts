import { takeTurn } from '@/lib/limits';

const from = (address: string) =>
  new Request('http://localhost:3000', {
    headers: { 'x-forwarded-for': `${address}, 10.0.0.1` },
  });

describe('takeTurn', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    process.env.QUESTIONS_PER_HOUR = '2';
  });
  afterEach(() => {
    jest.useRealTimers();
    delete process.env.QUESTIONS_PER_HOUR;
  });

  it('stops one visitor, not the others, and lets them back in after an hour', () => {
    const take = (address: string) =>
      takeTurn('QUESTIONS_PER_HOUR', from(address));
    expect(take('1.1.1.1')).toBeUndefined();
    jest.advanceTimersByTime(10 * 60 * 1000);
    expect(take('1.1.1.1')).toBeUndefined();
    expect(take('1.1.1.1')).toBe(50 * 60);
    expect(take('2.2.2.2')).toBeUndefined();

    jest.advanceTimersByTime(50 * 60 * 1000);
    expect(take('1.1.1.1')).toBeUndefined();
    expect(take('1.1.1.1')).toBe(10 * 60);
  });

  it('keeps the normal limit when the setting is not a number', () => {
    process.env.QUESTIONS_PER_HOUR = 'many';
    const take = () => takeTurn('QUESTIONS_PER_HOUR', from('3.3.3.3'), 30);
    expect(take()).toBeUndefined();
    expect(take()).toBeGreaterThan(0);
  });
});
