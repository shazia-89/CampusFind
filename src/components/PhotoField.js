import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../context/ThemeContext';
import { useStyles } from '../theme/useStyles';
import { usePhotoPicker } from '../hooks/usePhotoPicker';
import { font, radius, spacing } from '../theme/layout';
import ItemPhoto from './ItemPhoto';
import AppButton from './AppButton';

// Photo section of the report form: preview + "Camera" / "Gallery" buttons.
export default function PhotoField({ uri, onChange, category, type }) {
  const { colors } = useAppTheme();
  const styles = useStyles(createStyles);
  const { isPicking, pickFromCamera, pickFromLibrary } = usePhotoPicker();

  const choose = async (picker) => {
    const picked = await picker();
    if (picked) onChange(picked);
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>Photo (optional)</Text>
      <View style={styles.previewBox}>
        <ItemPhoto uri={uri} category={category} type={type} style={styles.preview} iconSize={44} />
        {uri ? (
          <Pressable style={styles.remove} onPress={() => onChange(null)} accessibilityLabel="Remove photo">
            <Ionicons name="close" size={18} color="#fff" />
          </Pressable>
        ) : null}
      </View>
      <View style={styles.buttons}>
        <AppButton
          title="Camera"
          icon="camera-outline"
          variant="secondary"
          style={styles.flex}
          disabled={isPicking}
          onPress={() => choose(pickFromCamera)}
        />
        <AppButton
          title="Gallery"
          icon="images-outline"
          variant="secondary"
          style={styles.flex}
          disabled={isPicking}
          onPress={() => choose(pickFromLibrary)}
        />
      </View>
      <Text style={[styles.hint, { color: colors.textMuted }]}>A clear photo helps the owner recognise the item.</Text>
    </View>
  );
}

const createStyles = (colors) => ({
  wrapper: { marginBottom: spacing.lg },
  label: { fontSize: font.body, fontWeight: '600', color: colors.text, marginBottom: spacing.sm },
  previewBox: { position: 'relative' },
  preview: { width: '100%', height: 180, borderRadius: radius.lg },
  remove: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 16,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttons: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  flex: { flex: 1 },
  hint: { fontSize: font.small, marginTop: spacing.xs },
});
