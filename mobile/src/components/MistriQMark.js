import React from 'react';
import Svg, { Path, Circle } from 'react-native-svg';

export default function MistriQMark({ size = 36, color = '#10B981', ringColor = '#10B981' }) {
  const s = size;

  return (
    <Svg width={s} height={s} viewBox="0 0 36 36" fill="none">
      {/* Outer Q Circle Ring */}
      <Circle
        cx="18"
        cy="17"
        r="12.5"
        stroke={ringColor}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Checkmark inside Q */}
      <Path
        d="M12 17.5L16 21.5L24 12"
        stroke={color}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Leaf / Q Tail pointing down-right */}
      <Path
        d="M23 23C26.5 24 29 27.5 30 31C26.5 31 23 28.5 21.5 25"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Small leaf vein */}
      <Path
        d="M23 23L27.5 27.5"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </Svg>
  );
}
