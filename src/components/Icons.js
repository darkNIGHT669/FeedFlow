import React from 'react';
import Svg, { Path, Circle, Rect, Line, Polyline, Polygon } from 'react-native-svg';

const withIcon = (children) => {
  return ({ size = 24, color = 'currentColor', style, ...props }) => (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
      {...props}
    >
      {children}
    </Svg>
  );
};

export const Terminal = withIcon(
  <>
    <Polyline points="4 17 10 11 4 5" />
    <Line x1="12" x2="20" y1="19" y2="19" />
  </>
);

export const Sliders = withIcon(
  <>
    <Line x1="4" x2="4" y1="21" y2="14" />
    <Line x1="4" x2="4" y1="10" y2="3" />
    <Line x1="12" x2="12" y1="21" y2="12" />
    <Line x1="12" x2="12" y1="8" y2="3" />
    <Line x1="20" x2="20" y1="21" y2="16" />
    <Line x1="20" x2="20" y1="12" y2="3" />
    <Line x1="2" x2="6" y1="14" y2="14" />
    <Line x1="10" x2="14" y1="8" y2="8" />
    <Line x1="18" x2="22" y1="16" y2="16" />
  </>
);

export const Instagram = withIcon(
  <>
    <Rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <Path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <Line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </>
);

export const Settings = withIcon(
  <>
    <Circle cx="12" cy="12" r="3" />
    <Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </>
);

export const BarChart2 = withIcon(
  <>
    <Line x1="18" x2="18" y1="20" y2="10" />
    <Line x1="12" x2="12" y1="20" y2="4" />
    <Line x1="6" x2="6" y1="20" y2="14" />
  </>
);

export const Sparkles = withIcon(
  <>
    <Path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    <Path d="m5 3 1 2.5L8.5 6 6 7 5 9.5 4 7 1.5 6 4 5.5z" />
    <Path d="m19 17 1 2.5 2.5.5-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" />
  </>
);

export const ArrowRight = withIcon(
  <>
    <Line x1="5" x2="19" y1="12" y2="12" />
    <Polyline points="12 5 19 12 12 19" />
  </>
);

export const ArrowUp = withIcon(
  <>
    <Line x1="12" x2="12" y1="19" y2="5" />
    <Polyline points="5 12 12 5 19 12" />
  </>
);

export const ArrowDown = withIcon(
  <>
    <Line x1="12" x2="12" y1="5" y2="19" />
    <Polyline points="19 12 12 19 5 12" />
  </>
);

export const EyeOff = withIcon(
  <>
    <Path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
    <Path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
    <Path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
    <Line x1="2" x2="22" y1="2" y2="22" />
  </>
);

export const AlertCircle = withIcon(
  <>
    <Circle cx="12" cy="12" r="10" />
    <Line x1="12" x2="12" y1="8" y2="12" />
    <Line x1="12" x2="12.01" y1="16" y2="16" />
  </>
);

export const Shield = withIcon(
  <>
    <Path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c4 0 7-2 7-2s3 2 7 2a1 1 0 0 1 1 1v7z" />
  </>
);

export const Key = withIcon(
  <>
    <Path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 1.5 1.5M15.5 7.5 14 6" />
  </>
);

export const CheckCircle2 = withIcon(
  <>
    <Circle cx="12" cy="12" r="10" />
    <Path d="m9 12 2 2 4-4" />
  </>
);

export const RefreshCw = withIcon(
  <>
    <Path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <Path d="M3 3v5h5" />
    <Path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
    <Path d="M16 16h5v5" />
  </>
);

export const Clock = withIcon(
  <>
    <Circle cx="12" cy="12" r="10" />
    <Polyline points="12 6 12 12 16 14" />
  </>
);

export const TrendingUp = withIcon(
  <>
    <Polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <Polyline points="17 6 23 6 23 12" />
  </>
);

export const Play = withIcon(
  <>
    <Polygon points="5 3 19 12 5 21 5 3" />
  </>
);

export const Pause = withIcon(
  <>
    <Rect width="4" height="16" x="6" y="4" rx="1" />
    <Rect width="4" height="16" x="14" y="4" rx="1" />
  </>
);

export const Eye = withIcon(
  <>
    <Path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <Circle cx="12" cy="12" r="3" />
  </>
);

export const ArrowUpRight = withIcon(
  <>
    <Line x1="7" x2="17" y1="17" y2="7" />
    <Polyline points="7 7 17 7 17 17" />
  </>
);

export const ArrowDownRight = withIcon(
  <>
    <Line x1="7" x2="17" y1="7" y2="17" />
    <Polyline points="17 7 17 17 7 17" />
  </>
);

export const LogOut = withIcon(
  <>
    <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <Polyline points="16 17 21 12 16 7" />
    <Line x1="21" x2="9" y1="12" y2="12" />
  </>
);

export const HelpCircle = withIcon(
  <>
    <Circle cx="12" cy="12" r="10" />
    <Path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
    <Line x1="12" x2="12.01" y1="17" y2="17" />
  </>
);

export const ShieldAlert = withIcon(
  <>
    <Path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c4 0 7-2 7-2s3 2 7 2a1 1 0 0 1 1 1v7z" />
    <Line x1="12" x2="12" y1="8" y2="12" />
    <Line x1="12" x2="12.01" y1="16" y2="16" />
  </>
);

export const Bell = withIcon(
  <>
    <Path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <Path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </>
);

export const User = withIcon(
  <>
    <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <Circle cx="12" cy="7" r="4" />
  </>
);

export const TrendingDown = withIcon(
  <>
    <Polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
    <Polyline points="17 18 23 18 23 12" />
  </>
);

export const Info = withIcon(
  <>
    <Circle cx="12" cy="12" r="10" />
    <Line x1="12" x2="12" y1="16" y2="12" />
    <Line x1="12" x2="12.01" y1="8" y2="8" />
  </>
);

