import { DollarAmountPipe } from './dollar-amount-pipe';

describe('DollarAmountPipe', () => {
  let pipe: DollarAmountPipe;

  beforeEach(() => {
    pipe = new DollarAmountPipe();
  });

  it('creates an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it.each([
    { dollars: 0, cents: 0, expected: '$0.00' },
    { dollars: 5, cents: 0, expected: '$5.00' },
    { dollars: 12, cents: 5, expected: '$12.05' },
    { dollars: 12, cents: 34, expected: '$12.34' },
    { dollars: 1200, cents: 99, expected: '$1200.99' },
  ])(
    'formats $dollars and $cents cents as $expected',
    ({ dollars, cents, expected }) => {
      expect(pipe.transform({ dollars, cents })).toBe(expected);
    },
  );

  it('ignores additional transform arguments', () => {
    expect(pipe.transform({ dollars: 42, cents: 5 }, 'ignored', 123)).toBe('$42.05');
  });
});
