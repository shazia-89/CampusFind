import { hasErrors, isValidDateString, validateClaim, validateItem, validateSignIn } from '../src/utils/validation';
import { buildClaimEmail } from '../src/screens/ClaimScreen';

const today = new Date(2026, 11, 17); // 17 Dec 2026

const validItem = {
  type: 'lost',
  title: 'Blue umbrella',
  category: 'other',
  location: 'Library',
  description: '',
  date: '2026-12-16',
};

describe('validateSignIn', () => {
  it('accepts a correct university profile', () => {
    expect(validateSignIn({ name: 'Dias', email: 'dias@almau.edu.kz', phone: '' })).toEqual({});
  });

  it('rejects short names, wrong e-mail domains and bad phones', () => {
    const errors = validateSignIn({ name: 'D', email: 'dias@gmail.com', phone: 'abc' });
    expect(Object.keys(errors).sort()).toEqual(['email', 'name', 'phone']);
    expect(errors.email).toMatch(/almau\.edu\.kz/);
  });

  it('rejects a malformed e-mail', () => {
    expect(validateSignIn({ name: 'Dias', email: 'not-an-email' }).email).toBeDefined();
  });
});

describe('isValidDateString', () => {
  it.each([
    ['2026-12-01', true],
    ['2026-02-30', false],
    ['2026-13-01', false],
    ['01.12.2026', false],
    ['', false],
  ])('%s -> %s', (value, expected) => {
    expect(isValidDateString(value)).toBe(expected);
  });
});

describe('validateItem', () => {
  it('accepts a valid item', () => {
    expect(hasErrors(validateItem(validItem, today))).toBe(false);
  });

  it('requires title, category and location', () => {
    const errors = validateItem({ ...validItem, title: ' a ', category: '', location: '' }, today);
    expect(errors).toHaveProperty('title');
    expect(errors).toHaveProperty('category');
    expect(errors).toHaveProperty('location');
  });

  it('does not allow future dates', () => {
    expect(validateItem({ ...validItem, date: '2026-12-25' }, today).date).toMatch(/future/);
  });

  it('limits the description length', () => {
    expect(validateItem({ ...validItem, description: 'x'.repeat(501) }, today).description).toBeDefined();
  });
});

describe('claim form', () => {
  it('needs an answer only when the finder set a secret question', () => {
    const message = 'This is my bag, it has my name inside.';
    expect(validateClaim({ answer: '', message }, { requiresAnswer: true })).toHaveProperty('answer');
    expect(validateClaim({ answer: '', message })).toEqual({});
    expect(validateClaim({ answer: 'x', message: 'short' })).toHaveProperty('message');
  });

  it('builds an e-mail with the question and the answer', () => {
    const item = { type: 'found', title: 'Keys', ownerName: 'Madina', verificationQuestion: 'Keychain color?' };
    const user = { name: 'Dias', email: 'dias@almau.edu.kz' };
    const { subject, body } = buildClaimEmail({ item, user, answer: ' Red ', message: 'These are my keys.' });
    expect(subject).toBe('CampusFind: Claim for "Keys"');
    expect(body).toContain('Your question: Keychain color?');
    expect(body).toContain('My answer: Red');
    expect(body).toContain('Dias (dias@almau.edu.kz)');
  });
});
