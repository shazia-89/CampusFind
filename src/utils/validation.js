import { ALLOWED_EMAIL_DOMAINS } from '../constants/config';
import { CATEGORIES, ITEM_TYPES } from '../constants/categories';
import { LOCATIONS } from '../constants/locations';

const EMAIL_RE = /^[^\s@]+@([^\s@]+\.[^\s@]+)$/;
const PHONE_RE = /^\+?[0-9 ()-]{7,20}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// Each validator returns an object { fieldName: 'error message' }.
// An empty object means "everything is valid".

export function validateSignIn({ name, email, phone }) {
  const errors = {};
  const cleanName = (name ?? '').trim();
  const cleanEmail = (email ?? '').trim().toLowerCase();
  const cleanPhone = (phone ?? '').trim();

  if (cleanName.length < 2) errors.name = 'Please enter your name (at least 2 letters).';
  else if (cleanName.length > 40) errors.name = 'Name is too long (max 40 characters).';

  const match = cleanEmail.match(EMAIL_RE);
  if (!match) errors.email = 'Please enter a valid e-mail address.';
  else if (!ALLOWED_EMAIL_DOMAINS.includes(match[1])) {
    errors.email = `Use your university e-mail (@${ALLOWED_EMAIL_DOMAINS[0]}).`;
  }

  if (cleanPhone && !PHONE_RE.test(cleanPhone)) {
    errors.phone = 'Phone can contain digits, spaces, +, - and brackets.';
  }
  return errors;
}

export function isValidDateString(value) {
  if (!DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  // new Date(2026, 1, 30) silently becomes 2 March, so we check the parts again.
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

export function validateItem(form, today = new Date()) {
  const errors = {};
  const title = (form.title ?? '').trim();
  const description = (form.description ?? '').trim();

  if (![ITEM_TYPES.LOST, ITEM_TYPES.FOUND].includes(form.type)) {
    errors.type = 'Choose "I lost" or "I found".';
  }
  if (title.length < 3) errors.title = 'Title must have at least 3 characters.';
  else if (title.length > 60) errors.title = 'Title is too long (max 60 characters).';

  if (!CATEGORIES.some((c) => c.id === form.category)) errors.category = 'Pick a category.';
  if (!LOCATIONS.includes(form.location)) errors.location = 'Pick where it happened.';

  if (description.length > 500) errors.description = 'Description is too long (max 500).';
  if ((form.verificationQuestion ?? '').trim().length > 100) {
    errors.verificationQuestion = 'Question is too long (max 100).';
  }

  if (!isValidDateString(form.date ?? '')) {
    errors.date = 'Use the format YYYY-MM-DD, for example 2026-12-01.';
  } else {
    const picked = new Date(`${form.date}T00:00:00`);
    const endOfToday = new Date(today);
    endOfToday.setHours(23, 59, 59, 999);
    if (picked > endOfToday) errors.date = 'The date cannot be in the future.';
  }
  if (form.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(form.time)) errors.time = 'Use HH:MM (24-hour format).';
  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}

// Claim form: the person who thinks the item is theirs (or who found it) writes a message.
// If the finder set a secret question, an answer is required.
export function validateClaim({ answer = '', message = '' }, { requiresAnswer = false } = {}) {
  const errors = {};
  if (requiresAnswer && answer.trim().length < 2) errors.answer = 'Please answer the question.';
  if (message.trim().length < 10) errors.message = 'Write at least 10 characters so the owner understands.';
  else if (message.trim().length > 300) errors.message = 'Message is too long (max 300).';
  return errors;
}
