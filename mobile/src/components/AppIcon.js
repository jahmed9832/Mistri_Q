import React from 'react';
import Svg, { Path, Circle, Rect, Polygon } from 'react-native-svg';

export default function AppIcon({ name, size = 20, color = '#334155', style }) {
  const s = size;

  switch (name) {
    case 'search':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Circle cx="11" cy="11" r="7" stroke={color} strokeWidth="2.2" />
          <Path d="M20 20L16 16" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        </Svg>
      );

    case 'layers':
    case 'layers-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M12 2L2 7L12 12L22 7L12 2Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <Path d="M2 12L12 17L22 12" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <Path d="M2 17L12 22L22 17" stroke={color} strokeWidth="2" strokeLinejoin="round" />
        </Svg>
      );

    case 'location':
    case 'location-outline':
    case 'location-sharp':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path
            d="M12 21C16 16.5 19 12.2 19 8.5C19 4.6 15.9 1.5 12 1.5C8.1 1.5 5 4.6 5 8.5C5 12.2 8 16.5 12 21Z"
            stroke={color}
            strokeWidth="2.2"
          />
          <Circle cx="12" cy="8.5" r="3" stroke={color} strokeWidth="2.2" />
        </Svg>
      );

    case 'navigate':
    case 'navigate-outline':
    case 'navigate-circle':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path
            d="M3 11L22 2L13 21L11 13L3 11Z"
            stroke={color}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'calendar':
    case 'calendar-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Rect x="3" y="4" width="18" height="18" rx="3" stroke={color} strokeWidth="2" />
          <Path d="M16 2V6M8 2V6M3 10H21" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case 'chevron-down':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M6 9L12 15L18 9" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'chevron-forward':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M9 18L15 12L9 6" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'arrow-back':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M19 12H5M12 19L5 12L12 5" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'arrow-forward':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M5 12H19M12 5L19 12L12 19" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'close':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M18 6L6 18M6 6L18 18" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        </Svg>
      );

    case 'close-circle':
    case 'close-circle-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
          <Path d="M15 9L9 15M9 9L15 15" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case 'star':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill={color} style={style}>
          <Path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
        </Svg>
      );

    case 'checkmark':
    case 'checkmark-sharp':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M20 6L9 17L4 12" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'checkmark-circle':
    case 'checkmark-circle-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
          <Path d="M8 12L11 15L16 9" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'call':
    case 'call-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path
            d="M22 16.92V19.92C22 20.48 21.54 20.94 20.97 20.92C10.5 20.5 3.5 13.5 3.08 3.03C3.06 2.46 3.52 2 4.08 2H7.08C7.57 2 7.98 2.36 8.06 2.85C8.22 3.86 8.52 4.84 8.94 5.76C9.1 6.1 9.02 6.5 8.76 6.76L6.97 8.55C8.5 11.66 11.34 14.5 14.45 16.03L16.24 14.24C16.5 13.98 16.9 13.9 17.24 14.06C18.16 14.48 19.14 14.78 20.15 14.94C20.64 15.02 21 15.43 21 15.92V16.92Z"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'shield-checkmark':
    case 'shield-checkmark-outline':
    case 'shield-check':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path
            d="M12 2L4 5V11C4 16.5 7.4 21.6 12 23C16.6 21.6 20 16.5 20 11V5L12 2Z"
            stroke={color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <Path d="M9 12L11.5 14.5L15.5 9.5" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'options':
    case 'options-outline':
    case 'filter':
    case 'sliders':
    case 'sliders-horizontal':
    case 'tune':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M4 6H12M16 6H20" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <Circle cx="14" cy="6" r="2.2" stroke={color} strokeWidth="2" />
          <Path d="M4 12H8M12 12H20" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <Circle cx="10" cy="12" r="2.2" stroke={color} strokeWidth="2" />
          <Path d="M4 18H14M18 18H20" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <Circle cx="16" cy="18" r="2.2" stroke={color} strokeWidth="2" />
        </Svg>
      );

    case 'lock':
    case 'lock-closed':
    case 'lock-outline':
    case 'lock-closed-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Rect x="5" y="11" width="14" height="10" rx="2" stroke={color} strokeWidth="2" />
          <Path d="M8 11V7C8 4.79 9.79 3 12 3C14.21 3 16 4.79 16 7V11" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <Circle cx="12" cy="16" r="1.5" fill={color} />
        </Svg>
      );

    case 'person-add':
    case 'person-add-outline':
    case 'user-plus':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M16 21V19C16 16.8 14.2 15 12 15H5C2.8 15 1 16.8 1 19V21" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <Circle cx="8.5" cy="7" r="4" stroke={color} strokeWidth="2" />
          <Path d="M20 8V14M17 11H23" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        </Svg>
      );

    case 'paper-plane':
    case 'send':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M22 2L11 13M22 2L15 22L11 13M22 2L2 9L11 13" stroke={color} strokeWidth="2" strokeLinejoin="round" />
        </Svg>
      );

    case 'briefcase':
    case 'briefcase-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Rect x="2" y="7" width="20" height="14" rx="2" stroke={color} strokeWidth="2" />
          <Path d="M16 7V4C16 3.4 15.6 3 15 3H9C8.4 3 8 3.4 8 4V7" stroke={color} strokeWidth="2" />
          <Path d="M2 13H22" stroke={color} strokeWidth="2" />
        </Svg>
      );

    case 'person':
    case 'person-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M20 21V19C20 16.8 18.2 15 16 15H8C5.8 15 4 16.8 4 19V21" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <Circle cx="12" cy="7" r="4" stroke={color} strokeWidth="2" />
        </Svg>
      );

    case 'people':
    case 'people-outline':
    case 'users':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M16 21V19C16 16.8 14.2 15 12 15H5C2.8 15 1 16.8 1 19V21" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <Circle cx="8.5" cy="7" r="4" stroke={color} strokeWidth="2" />
          <Path d="M22 21V19C22 17.2 20.8 15.7 19.2 15.2M16 3.2C17.2 3.7 18 4.9 18 6.3C18 7.7 17.2 8.9 16 9.4" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case 'log-in':
    case 'log-in-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M15 3H19C20.1 3 21 3.9 21 5V19C21 20.1 20.1 21 19 21H15" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <Path d="M10 17L15 12L10 7M15 12H3" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'log-out':
    case 'log-out-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M9 21H5C3.9 21 3 20.1 3 19V5C3 3.9 3.9 3 5 3H9" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <Path d="M16 17L21 12L16 7M21 12H9" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'trash':
    case 'trash-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M3 6H21M19 6V20C19 21.1 18.1 22 17 22H7C5.9 22 5 21.1 5 20V6M8 6V4C8 2.9 8.9 2 10 2H14C15.1 2 16 2.9 16 4V6" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case 'server':
    case 'server-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Rect x="2" y="2" width="20" height="8" rx="2" stroke={color} strokeWidth="2" />
          <Rect x="2" y="14" width="20" height="8" rx="2" stroke={color} strokeWidth="2" />
          <Path d="M6 6H6.01M6 18H6.01" stroke={color} strokeWidth="3" strokeLinecap="round" />
        </Svg>
      );

    case 'time':
    case 'time-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
          <Path d="M12 6V12L16 14" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case 'cash':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Rect x="2" y="6" width="20" height="12" rx="2" stroke={color} strokeWidth="2" />
          <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth="2" />
        </Svg>
      );

    case 'ribbon':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Circle cx="12" cy="8" r="6" stroke={color} strokeWidth="2" />
          <Path d="M8.2 13.5L6 22L12 19L18 22L15.8 13.5" stroke={color} strokeWidth="2" strokeLinejoin="round" />
        </Svg>
      );

    case 'eye':
    case 'eye-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M1 12C1 12 5 4 12 4C19 4 23 12 23 12C23 12 19 20 12 20C5 20 1 12 1 12Z" stroke={color} strokeWidth="2" />
          <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth="2" />
        </Svg>
      );

    case 'eye-off':
    case 'eye-off-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M17.9 17.9C16.2 19.2 14.2 20 12 20C5 20 1 12 1 12C2.2 9.8 4.1 7.8 6.3 6.6M9.9 4.2C10.6 4.1 11.3 4 12 4C19 4 23 12 23 12C21.8 14.1 20.1 15.9 18 17.1M1 1L23 23" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case 'key':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Circle cx="8" cy="8" r="6" stroke={color} strokeWidth="2" />
          <Path d="M12.5 12.5L21 21M17 17L19 19M19 15L22 18" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case 'reload':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M23 4V10H17M1 20V14H7" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10M23 14L18.36 18.36A9 9 0 0 1 3.51 15" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'information-circle':
    case 'information-circle-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
          <Path d="M12 16V12M12 8H12.01" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        </Svg>
      );

    case 'documents':
    case 'documents-outline':
    case 'receipt':
    case 'receipt-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Rect x="4" y="2" width="16" height="20" rx="2" stroke={color} strokeWidth="2" />
          <Path d="M8 7H16M8 12H16M8 17H12" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case 'construct':
    case 'construct-outline':
    case 'build':
    case 'build-outline':
    case 'hammer':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'water':
    case 'water-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'flash':
    case 'flash-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'car':
    case 'car-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5H6.5c-.66 0-1.22.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 6.5h11l1.2 3.5H5.3l1.2-3.5z" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <Circle cx="7.5" cy="14.5" r="1.5" fill={color} />
          <Circle cx="16.5" cy="14.5" r="1.5" fill={color} />
        </Svg>
      );

    case 'business':
    case 'business-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Rect x="4" y="2" width="16" height="20" rx="2" stroke={color} strokeWidth="2" />
          <Path d="M9 22V18H15V22M8 6H10M14 6H16M8 10H10M14 10H16M8 14H10M14 14H16" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case 'color-palette':
    case 'color-palette-outline':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M12 2C6.49 2 2 6.49 2 12c0 4.41 3.59 8 8 8h1a2 2 0 0 0 2-2c0-.5-.2-1-.5-1.4-.3-.4-.5-.9-.5-1.4 0-1.1.9-2 2-2h2.5c4.14 0 7.5-3.36 7.5-7.5C22 5.58 17.52 2 12 2z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          <Circle cx="7.5" cy="9.5" r="1.5" fill={color} />
          <Circle cx="12" cy="6.5" r="1.5" fill={color} />
          <Circle cx="16.5" cy="9.5" r="1.5" fill={color} />
        </Svg>
      );

    case 'notifications':
    case 'notifications-outline':
    case 'bell':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path
            d="M18 8A6 6 0 0 0 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M13.73 21C13.55 21.3 13.3 21.55 13 21.72C12.7 21.9 12.35 22 12 22C11.65 22 11.3 21.9 11 21.72C10.7 21.55 10.45 21.3 10.27 21"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'masonry':
    case 'brick':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Rect x="3" y="4" width="18" height="16" rx="2" stroke={color} strokeWidth="1.9" />
          <Path d="M3 9.5H21M3 14.5H21" stroke={color} strokeWidth="1.9" />
          <Path d="M12 4V9.5M7.5 9.5V14.5M16.5 9.5V14.5M12 14.5V20" stroke={color} strokeWidth="1.9" />
        </Svg>
      );

    case 'plumbing':
    case 'wrench':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path
            d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'saw':
    case 'carpentry':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path
            d="M4 18L18 4L21 7L7 21H4V18Z"
            stroke={color}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <Path d="M14 8L16 10M11 11L13 13M8 14L10 16" stroke={color} strokeWidth="1.8" />
          <Circle cx="6" cy="19" r="1" fill={color} />
        </Svg>
      );

    case 'paint-roller':
    case 'brush':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Rect x="4" y="3" width="16" height="6" rx="2" stroke={color} strokeWidth="1.9" />
          <Path d="M12 9V14C12 15.1 11.1 16 10 16H8C6.9 16 6 16.9 6 18V21" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      );

    case 'snow':
    case 'snowflake':
    case 'ac':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path d="M12 2V22M2 12H22M4.93 4.93L19.07 19.07M4.93 19.07L19.07 4.93" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
          <Path d="M12 6L14 4M12 6L10 4M12 18L14 20M12 18L10 20M6 12L4 14M6 12L4 10M18 12L20 14M18 12L20 10" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        </Svg>
      );

    case 'tiles':
    case 'grid':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Rect x="3" y="3" width="8" height="8" rx="1.5" stroke={color} strokeWidth="1.9" />
          <Rect x="13" y="3" width="8" height="8" rx="1.5" stroke={color} strokeWidth="1.9" />
          <Rect x="3" y="13" width="8" height="8" rx="1.5" stroke={color} strokeWidth="1.9" />
          <Rect x="13" y="13" width="8" height="8" rx="1.5" stroke={color} strokeWidth="1.9" />
        </Svg>
      );

    case 'welder':
    case 'flame':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Path
            d="M8.5 14.5A2.5 2.5 0 0 0 11 17C12.38 17 13.5 15.88 13.5 14.5C13.5 13.06 12.31 11.5 11 10C9.69 11.5 8.5 13.06 8.5 14.5Z"
            stroke={color}
            strokeWidth="1.8"
          />
          <Path
            d="M12 3C8 8 5 12 5 16C5 19.87 8.13 23 12 23C15.87 23 19 19.87 19 16C19 12 16 8 12 3Z"
            stroke={color}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'apps':
    case 'all-services':
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Circle cx="5" cy="5" r="2" fill={color} />
          <Circle cx="12" cy="5" r="2" fill={color} />
          <Circle cx="19" cy="5" r="2" fill={color} />
          <Circle cx="5" cy="12" r="2" fill={color} />
          <Circle cx="12" cy="12" r="2" fill={color} />
          <Circle cx="19" cy="12" r="2" fill={color} />
          <Circle cx="5" cy="19" r="2" fill={color} />
          <Circle cx="12" cy="19" r="2" fill={color} />
          <Circle cx="19" cy="19" r="2" fill={color} />
        </Svg>
      );

    default:
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" style={style}>
          <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
        </Svg>
      );
  }
}
