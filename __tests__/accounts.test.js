import AsyncStorage from '@react-native-async-storage/async-storage';
import { registerLocalAccount, loginLocalAccount, updateStoredProfile } from '../src/api/localAccounts';
const form = { name: 'Demo Learner', email: 'learner@almau.edu.kz', phone: '', password: 'demo-password' };
beforeEach(() => AsyncStorage.clear());
test('registers and logs in without storing raw password', async () => {
  const profile = await registerLocalAccount(form);
  expect(profile.role).toBe('student');
  expect(await loginLocalAccount(form.email, form.password)).toEqual(profile);
  expect(await AsyncStorage.getItem('campusfind/demo-account/' + form.email)).not.toContain(form.password);
  await expect(loginLocalAccount(form.email, 'wrong')).rejects.toThrow('incorrect');
});
test('rejects duplicate account and restores edited profile', async () => {
  const profile = await registerLocalAccount(form);
  await expect(registerLocalAccount(form)).rejects.toThrow('exists');
  await updateStoredProfile({ ...profile, name: 'New Name' });
  expect((await loginLocalAccount(form.email, form.password)).name).toBe('New Name');
});
