// Classroom-local account storage. No server verified identity: use fictional credentials only.
// Salted digest avoids storing plaintext passwords, but is not a production password KDF.
import * as Crypto from 'expo-crypto';
import { loadJSON, saveJSON } from '../storage/storage';
const PREFIX = 'campusfind/demo-account/';
const key = (email) => PREFIX + email.trim().toLowerCase();
const digest = (salt, password) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, salt + ':' + password);
export async function registerLocalAccount({ name, email, phone, password }) {
  const normalized = email.trim().toLowerCase();
  if (normalized.endsWith('.demo@almau.edu.kz')) throw new Error('Use a quick demo account instead.');
  if (await loadJSON(key(normalized))) throw new Error('This local account exists. Choose Sign in.');
  if (typeof password !== 'string' || password.length < 8 || password.length > 72)
    throw new Error('Choose a demo password between 8 and 72 characters.');
  const salt = Crypto.randomUUID(),
    hash = await digest(salt, password);
  const profile = {
    name: name.trim(),
    email: normalized,
    phone: (phone || '').trim(),
    role: 'student',
    joinedAt: new Date().toISOString(),
  };
  if (!(await saveJSON(key(normalized), { profile, salt, hash }))) throw new Error('Could not store the demo account.');
  return profile;
}
export async function loginLocalAccount(email, password) {
  const record = await loadJSON(key(email));
  if (!record || (await digest(record.salt, password)) !== record.hash)
    throw new Error('Email or demo password is incorrect.');
  return record.profile;
}
export async function updateStoredProfile(profile) {
  const record = await loadJSON(key(profile.email));
  if (record) return saveJSON(key(profile.email), { ...record, profile });
  return true;
}
