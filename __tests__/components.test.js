import { fireEvent, render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '../src/context/ThemeContext';
import ItemCard from '../src/components/ItemCard';
import AppButton from '../src/components/AppButton';
import FormField from '../src/components/FormField';
import { EmptyState, ErrorState } from '../src/components/StateViews';
import PhotoField from '../src/components/PhotoField';
import * as ImagePicker from 'expo-image-picker';

const withTheme = (ui) => render(<ThemeProvider>{ui}</ThemeProvider>);

const item = {
  id: 'x1',
  type: 'lost',
  title: 'Grey backpack',
  category: 'bags',
  location: 'Library',
  date: '2026-12-01',
  status: 'open',
};

describe('ItemCard', () => {
  it('shows the item and reacts to taps', async () => {
    const onPress = jest.fn();
    const onToggleFavorite = jest.fn();
    await withTheme(<ItemCard item={item} isFavorite={false} onPress={onPress} onToggleFavorite={onToggleFavorite} />);

    expect(screen.getByText('Grey backpack')).toBeTruthy();
    expect(screen.getByText('LOST')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('item-card-x1'));
    expect(onPress).toHaveBeenCalledWith(item);
    await fireEvent.press(screen.getByTestId('favorite-x1'));
    expect(onToggleFavorite).toHaveBeenCalledWith('x1');
  });

  it('shows RETURNED for resolved items', async () => {
    await withTheme(
      <ItemCard item={{ ...item, status: 'resolved' }} isFavorite onPress={() => {}} onToggleFavorite={() => {}} />,
    );
    expect(screen.getByText('RETURNED')).toBeTruthy();
    expect(screen.getByLabelText('Remove from saved')).toBeTruthy();
  });
});

describe('AppButton', () => {
  it('does not fire while loading', async () => {
    const onPress = jest.fn();
    await withTheme(<AppButton title="Save" testID="btn" loading onPress={onPress} />);
    await fireEvent.press(screen.getByTestId('btn'));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('FormField', () => {
  it('shows the error message and a character counter', async () => {
    await withTheme(<FormField label="Title" value="abc" maxLength={60} error="Too short" onChangeText={() => {}} />);
    expect(screen.getByText('Too short')).toBeTruthy();
    expect(screen.getByText('3/60')).toBeTruthy();
  });
});

describe('State views', () => {
  it('ErrorState calls onRetry', async () => {
    const onRetry = jest.fn();
    await withTheme(<ErrorState message="No connection" onRetry={onRetry} />);
    await fireEvent.press(screen.getByText('Try again'));
    expect(onRetry).toHaveBeenCalled();
  });

  it('EmptyState renders its action', async () => {
    const onAction = jest.fn();
    await withTheme(<EmptyState title="Nothing here" actionTitle="Report" onAction={onAction} />);
    await fireEvent.press(screen.getByText('Report'));
    expect(onAction).toHaveBeenCalled();
  });
});

describe('PhotoField (device capability)', () => {
  it('asks for camera permission and returns the photo', async () => {
    const onChange = jest.fn();
    await withTheme(<PhotoField uri={null} onChange={onChange} category="bags" type="lost" />);
    await fireEvent.press(screen.getByText('Camera'));
    expect(ImagePicker.requestCameraPermissionsAsync).toHaveBeenCalled();
    expect(onChange).toHaveBeenCalledWith('file:///photo.jpg');
  });

  it('does nothing when the user cancels the gallery', async () => {
    const onChange = jest.fn();
    await withTheme(<PhotoField uri={null} onChange={onChange} category="bags" type="lost" />);
    await fireEvent.press(screen.getByText('Gallery'));
    expect(onChange).not.toHaveBeenCalled();
  });
});
