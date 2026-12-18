// Item categories shown as chips on the Browse and Report screens.
// `icon` is an Ionicons name (from @expo/vector-icons).
export const CATEGORIES = [
  { id: 'electronics', label: 'Electronics', icon: 'phone-portrait-outline' },
  { id: 'documents', label: 'ID & Documents', icon: 'card-outline' },
  { id: 'keys', label: 'Keys', icon: 'key-outline' },
  { id: 'bags', label: 'Bags & Wallets', icon: 'briefcase-outline' },
  { id: 'clothing', label: 'Clothing', icon: 'shirt-outline' },
  { id: 'books', label: 'Books & Notes', icon: 'book-outline' },
  { id: 'accessories', label: 'Accessories', icon: 'glasses-outline' },
  { id: 'other', label: 'Other', icon: 'cube-outline' },
];

export const ITEM_TYPES = {
  LOST: 'lost',
  FOUND: 'found',
};

export const ITEM_STATUS = {
  OPEN: 'open',
  RESOLVED: 'resolved',
};

export function getCategory(id) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
}
