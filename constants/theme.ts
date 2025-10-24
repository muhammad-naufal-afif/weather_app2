import { Platform } from 'react-native';

const tintColorLight = '#FFFFFF';
const tintColorDark = '#FFFFFF';

export const Colors = {
  light: {
    text: '#11181C',
    background: '#f5f7fa',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#A0A0A0',
    tabIconSelected: '#FFFFFF',
    gradientStart: '#8A2BE2',
    gradientEnd: '#4682B4',
    cardBackground: 'rgba(255, 255, 255, 0.2)',
    textPrimary: '#FFFFFF',
    textSecondary: '#E0E0E0',
    inputBackground: 'rgba(255, 255, 255, 0.15)',
    inputPlaceholder: '#C0C0C0',
    buttonPrimary: '#FFA500',
    buttonSecondary: 'rgba(255, 255, 255, 0.3)',
    tabBarBackground: '#6A0DAD',
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#A0A0A0',
    tabIconSelected: tintColorDark,
    gradientStart: '#483D8B',
    gradientEnd: '#191970',
    cardBackground: 'rgba(0, 0, 0, 0.3)',
    textPrimary: '#FFFFFF',
    textSecondary: '#E0E0E0',
    inputBackground: 'rgba(255, 255, 255, 0.1)',
    inputPlaceholder: '#A0A0A0',
    buttonPrimary: '#FFA500',
    buttonSecondary: 'rgba(255, 255, 255, 0.2)',
    tabBarBackground: '#301934',
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
