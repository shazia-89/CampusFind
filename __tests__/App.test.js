import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking } from 'react-native';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import App from '../App';
import { configureMockServer } from '../src/api/mockTransport';
import { STORAGE_KEYS } from '../src/constants/config';

// End-to-end style tests: the whole app with navigation, contexts and the demo server.

async function signIn() {
  await fireEvent.changeText(screen.getByTestId('name-input'), 'Dias Karimov');
  await fireEvent.changeText(screen.getByTestId('email-input'), 'dias@almau.edu.kz');
  await fireEvent.changeText(screen.getByTestId('password-input'), 'demo-pass-123');
  await fireEvent.press(screen.getByTestId('sign-in-button'));
  await screen.findByText('Welcome, Dias');
  await fireEvent.press(screen.getByText('Browse'));
}

const signedIn = () =>
  AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify({ name: 'Dias', email: 'dias@almau.edu.kz' }));

beforeEach(async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDED, 'true');
  configureMockServer({ minDelay: 0, maxDelay: 0, failureRate: 0 });
});

describe('CampusFind app', () => {
  it('shows onboarding slides on the very first launch', async () => {
    await AsyncStorage.removeItem(STORAGE_KEYS.ONBOARDED);
    await render(<App />);
    expect(await screen.findByText('Lost something?')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('onboarding-skip'));
    expect(await screen.findByTestId('sign-in-button')).toBeTruthy();
    expect(await AsyncStorage.getItem(STORAGE_KEYS.ONBOARDED)).toBe('true');
  });

  it('validates the sign-in form', async () => {
    await render(<App />);
    await screen.findByText('CampusFind');
    await fireEvent.changeText(screen.getByTestId('email-input'), 'me@gmail.com');
    await fireEvent.press(screen.getByTestId('sign-in-button'));
    expect(screen.getByText(/at least 2 letters/)).toBeTruthy();
    expect(screen.getByText(/Use your university e-mail/)).toBeTruthy();
  });

  it('signs in, saves the profile and shows the item list', async () => {
    await render(<App />);
    await screen.findByText('CampusFind');
    await signIn();
    expect(await screen.findByText('Black AirPods case')).toBeTruthy();
    const saved = JSON.parse(await AsyncStorage.getItem(STORAGE_KEYS.USER));
    expect(saved.email).toBe('dias@almau.edu.kz');
  });

  it('remembers the user after restart and filters with search + type', async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify({ name: 'Dias', email: 'dias@almau.edu.kz' }));
    await render(<App />);
    await fireEvent.press(await screen.findByText('Browse'));
    await screen.findByText('Black AirPods case');

    await fireEvent.press(screen.getByTestId('type-lost'));
    expect(screen.queryByText('Black AirPods case')).toBeNull();
    expect(screen.getByText('Grey backpack')).toBeTruthy();

    await fireEvent.changeText(screen.getByTestId('search-input'), 'zzz');
    expect(await screen.findByText('Nothing matches')).toBeTruthy();
    await fireEvent.press(screen.getAllByText('Clear filters')[0]);
    expect(await screen.findByText('Black AirPods case')).toBeTruthy();
  });

  it('opens item details through navigation params', async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify({ name: 'Dias', email: 'dias@almau.edu.kz' }));
    await render(<App />);
    await fireEvent.press(await screen.findByText('Browse'));
    await fireEvent.press(await screen.findByTestId('item-card-seed_4'));
    expect(await screen.findByTestId('details-screen')).toBeTruthy();
    expect(screen.getByText('Has a laptop charger and a green notebook inside.')).toBeTruthy();
    expect(screen.getByTestId('contact-button')).toBeTruthy();
  });

  it('reports a new item, then marks it as returned', async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify({ name: 'Dias', email: 'dias@almau.edu.kz' }));
    await render(<App />);
    await fireEvent.press(await screen.findByText('Browse'));
    await screen.findByText('Black AirPods case');
    await fireEvent.press(screen.getByText('Report'));

    // empty form -> validation errors
    await fireEvent.press(await screen.findByTestId('next-step'));
    expect(screen.getByText('Please fix the highlighted fields.')).toBeTruthy();

    await fireEvent.changeText(screen.getByTestId('title-input'), 'Blue umbrella');
    await fireEvent.press(screen.getByTestId('form-category-other'));
    await fireEvent.changeText(screen.getByTestId('description-input'), 'Long handle, white dots');
    await fireEvent.press(screen.getByTestId('next-step'));
    await fireEvent.press(screen.getByTestId('form-location-Library'));
    await fireEvent.press(screen.getByTestId('next-step'));
    await fireEvent.press(screen.getByTestId('submit-report'));

    expect(await screen.findByTestId('details-screen')).toBeTruthy();
    expect(screen.getByText('Long handle, white dots')).toBeTruthy();
    expect(screen.getByText('Dias (you)')).toBeTruthy();

    expect(screen.getByTestId('status-timeline')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('resolve-button'));
    expect(await screen.findByText(/back with its owner/)).toBeTruthy();
    expect(screen.getByText('Returned to owner')).toBeTruthy(); // new step in the timeline
  });

  it('saves an item with the heart and lists it on the Saved tab', async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify({ name: 'Dias', email: 'dias@almau.edu.kz' }));
    await render(<App />);
    await fireEvent.press(await screen.findByText('Browse'));
    await fireEvent.press(await screen.findByTestId('favorite-seed_3'));
    await fireEvent.press(screen.getByText('Saved'));
    expect(await screen.findByTestId('saved-list')).toBeTruthy();
    expect(screen.getByText('Car keys with a red keychain')).toBeTruthy();
    await waitFor(async () =>
      expect(JSON.parse(await AsyncStorage.getItem(STORAGE_KEYS.FAVORITES))['dias@almau.edu.kz']).toEqual(['seed_3']),
    );
  });

  it('sorts the list A–Z with the sort button', async () => {
    await signedIn();
    await render(<App />);
    await fireEvent.press(await screen.findByText('Browse'));
    await screen.findByText('Black AirPods case');
    await fireEvent.press(screen.getByTestId('sort-button')); // Oldest
    await fireEvent.press(screen.getByTestId('sort-button')); // A–Z
    expect(screen.getByLabelText('Sort: A–Z')).toBeTruthy();
    const titles = screen.getAllByTestId(/^item-card-/).map((card) => card.props.accessibilityLabel);
    expect(titles[0]).toMatch(/Beige umbrella/);
    expect(titles.every((t, i) => !i || titles[i - 1] !== t)).toBe(true);
  });

  it('claims a found item by answering the secret question', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    await signedIn();
    await render(<App />);
    await fireEvent.press(await screen.findByText('Browse'));
    await fireEvent.press(await screen.findByTestId('item-card-seed_1'));
    await fireEvent.press(await screen.findByTestId('contact-button'));
    expect(await screen.findByText('What sticker is on the case?')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('claim-send'));
    expect(screen.getByText('Please answer the question.')).toBeTruthy();
    expect(openURL).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByTestId('claim-answer'), 'A small cat');
    await fireEvent.changeText(screen.getByTestId('claim-message'), 'Hi! These are my AirPods, lost them on Monday.');
    await fireEvent.press(screen.getByTestId('claim-send'));
    expect(await screen.findByTestId('claim-sent')).toBeTruthy();
    expect(decodeURIComponent(openURL.mock.calls[0][0])).toContain('My answer: A small cat');
    openURL.mockRestore();
  });

  it('shows the error state with a retry button when the server is down', async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify({ name: 'Dias', email: 'dias@almau.edu.kz' }));
    configureMockServer({ failureRate: 1 });
    await render(<App />);
    await fireEvent.press(await screen.findByText('Browse'));
    expect(await screen.findByTestId('error-state')).toBeTruthy();

    configureMockServer({ failureRate: 0 });
    await fireEvent.press(screen.getByText('Try again'));
    await waitFor(() => expect(screen.getByText('Black AirPods case')).toBeTruthy());
  });
});
