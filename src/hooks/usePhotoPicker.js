import { useState } from 'react';
import { showMessage } from '../utils/dialogs';
import * as ImagePicker from 'expo-image-picker';

// Device capability: take a photo with the camera or choose one from the gallery.
// Asks for permission first and explains what to do if the user says "no".
export function usePhotoPicker() {
  const [isPicking, setIsPicking] = useState(false);

  const pick = async (source) => {
    setIsPicking(true);
    try {
      const permission =
        source === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        showMessage(
          'Permission needed',
          `CampusFind needs access to your ${source === 'camera' ? 'camera' : 'photos'} to add a picture. You can allow it in the phone settings.`,
        );
        return null;
      }

      const options = { mediaTypes: ['images'], allowsEditing: true, aspect: [4, 3], quality: 0.45, base64: true };
      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(options)
          : await ImagePicker.launchImageLibraryAsync(options);

      if (result.canceled || !result.assets?.length) return null;
      const asset = result.assets[0];
      if (asset.base64 && asset.base64.length > 1000000) {
        showMessage('Photo too large', 'Choose a smaller image (under about 750 KB).');
        return null;
      }
      return asset.base64 ? 'data:image/jpeg;base64,' + asset.base64 : asset.uri;
    } catch (error) {
      showMessage('Could not open the camera', error.message);
      return null;
    } finally {
      setIsPicking(false);
    }
  };

  return { isPicking, pickFromCamera: () => pick('camera'), pickFromLibrary: () => pick('library') };
}
