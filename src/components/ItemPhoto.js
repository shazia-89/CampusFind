import { Image, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../context/ThemeContext';
import { getCategory } from '../constants/categories';

const DEMO_PHOTOS = {
  'demo:1': require('../../assets/demo/item-1.jpg'),
  'demo:2': require('../../assets/demo/item-2.jpg'),
  'demo:3': require('../../assets/demo/item-3.jpg'),
  'demo:4': require('../../assets/demo/item-4.jpg'),
  'demo:5': require('../../assets/demo/item-5.jpg'),
  'demo:6': require('../../assets/demo/item-6.jpg'),
  'demo:7': require('../../assets/demo/item-7.jpg'),
  'demo:8': require('../../assets/demo/item-8.jpg'),
  'demo:9': require('../../assets/demo/item-9.jpg'),
  'demo:10': require('../../assets/demo/item-10.jpg'),
  'demo:11': require('../../assets/demo/item-11.jpg'),
  'demo:12': require('../../assets/demo/item-12.jpg'),
};

// Shows the item photo, or a big category icon when there is no photo.
export default function ItemPhoto({ uri, category, type, style, iconSize = 34 }) {
  const { colors } = useAppTheme();
  if (uri) {
    return (
      <Image
        source={DEMO_PHOTOS[uri] || { uri }}
        style={[style, DEMO_PHOTOS[uri] && { backgroundColor: '#E3E1DF' }]}
        resizeMode={DEMO_PHOTOS[uri] ? 'contain' : 'cover'}
        accessibilityLabel={DEMO_PHOTOS[uri] ? 'Illustrative demo item photo' : 'Item photo'}
      />
    );
  }
  return (
    <View
      style={[
        style,
        {
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: type === 'lost' ? colors.lostSoft : colors.foundSoft,
        },
      ]}
    >
      <Ionicons
        name={getCategory(category).icon}
        size={iconSize}
        color={type === 'lost' ? colors.lost : colors.found}
      />
    </View>
  );
}
