/**
 * @file Icon.tsx
 * @description Native vector icon wrapper using @expo/vector-icons Ionicons.
 * Zero HTML SVG tags; 100% compatible with iOS and Android React Native runtime.
 *
 * @author AI Assistant Collaboration
 */

import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import type { StyleProp, TextStyle } from 'react-native';

export type IconName =
  | 'home'
  | 'courses'
  | 'quiz'
  | 'profile'
  | 'search'
  | 'close'
  | 'star'
  | 'bookmark'
  | 'lock'
  | 'mail'
  | 'id'
  | 'timer'
  | 'check'
  | 'arrowRight'
  | 'arrowLeft'
  | 'bell'
  | 'cap'
  | 'edit'
  | 'refresh'
  | 'google'
  | 'shield'
  | 'mailOpen';

type IoniconGlyph = ComponentProps<typeof Ionicons>['name'];

// Peta terpusat yang menghubungkan nama ikon internal aplikasi ke glyph resmi `@expo/vector-icons/Ionicons`.
const ICON_MAP: Record<IconName, IoniconGlyph> = {
  home: 'home-outline',
  courses: 'book-outline',
  quiz: 'document-text-outline',
  profile: 'person-outline',
  search: 'search-outline',
  close: 'close-outline',
  star: 'star',
  bookmark: 'bookmark-outline',
  lock: 'lock-closed-outline',
  mail: 'mail-outline',
  id: 'card-outline',
  timer: 'time-outline',
  check: 'checkmark-outline',
  arrowRight: 'arrow-forward-outline',
  arrowLeft: 'arrow-back-outline',
  bell: 'notifications-outline',
  cap: 'school-outline',
  edit: 'create-outline',
  refresh: 'refresh-outline',
  google: 'logo-google',
  shield: 'shield-checkmark-outline',
  mailOpen: 'mail-open-outline',
};

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
}

export default function Icon({ name, size = 20, color = '#1c1917', style }: IconProps) {
  const glyph = ICON_MAP[name] || 'ellipse-outline';
  return <Ionicons name={glyph} size={size} color={color} style={style} />;
}
