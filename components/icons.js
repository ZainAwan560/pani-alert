// Inline SVG icon set (stroke, 24 grid). No emoji anywhere in the UI.
const I = ({ d, children, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d ? <path d={d} /> : children}
  </svg>
);
export const IconDrop = (p) => <I {...p} d="M12 3.5c-1 1.9-6 7.6-6 11.4a6 6 0 0 0 12 0C18 11.1 13 5.4 12 3.5Z" />;
export const IconBan = (p) => <I {...p}><circle cx="12" cy="12" r="8.5" /><path d="M6 6l12 12" /></I>;
export const IconRain = (p) => <I {...p}><path d="M7 15a4.5 4.5 0 1 1 .9-8.9A5.5 5.5 0 0 1 18.6 8 3.8 3.8 0 0 1 17.5 15H7Z" /><path d="M8.5 18.5l-.8 2M12.5 18.5l-.8 2M16.5 18.5l-.8 2" /></I>;
export const IconFlask = (p) => <I {...p}><path d="M10 3.5h4M10.8 3.5v5.2L5.6 18a2 2 0 0 0 1.8 3h9.2a2 2 0 0 0 1.8-3L13.2 8.7V3.5" /><path d="M8 15h8" /></I>;
export const IconTruck = (p) => <I {...p}><path d="M3 7h11v9H3zM14 10h3.5L21 13.5V16h-7" /><circle cx="7" cy="18" r="1.8" /><circle cx="17" cy="18" r="1.8" /></I>;
export const IconPin = (p) => <I {...p}><path d="M12 21s-6.5-5.4-6.5-10.4a6.5 6.5 0 0 1 13 0C18.5 15.6 12 21 12 21Z" /><circle cx="12" cy="10.5" r="2.3" /></I>;
export const IconCamera = (p) => <I {...p}><path d="M4 8h2.6l1.7-2.5h7.4L17.4 8H20v11H4z" /><circle cx="12" cy="13.2" r="3.4" /></I>;
export const IconCheck = (p) => <I {...p} d="M4.5 12.5l5 5L19.5 7" />;
export const IconArrow = (p) => <I {...p}><path d="M4 12h15M14 6l6 6-6 6" /></I>;
export const IconSearch = (p) => <I {...p}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></I>;
export const IconShield = (p) => <I {...p}><path d="M12 3.5l7 2.6v5.4c0 4.6-3 7.6-7 9-4-1.4-7-4.4-7-9V6.1z" /><path d="M9 11.8l2.2 2.2L15.4 9.8" /></I>;
export const IconChart = (p) => <I {...p}><path d="M4 20V10M10 20V4M16 20v-8M21 20H3" /></I>;
export const IconCopy = (p) => <I {...p}><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" transform="translate(2 2)" /></I>;
export const IconUsers = (p) => <I {...p}><circle cx="9" cy="8.5" r="3.5" /><path d="M3 20c.8-3.2 3.1-5 6-5s5.2 1.8 6 5M16 5.6a3.5 3.5 0 0 1 0 6M18.4 15.4c1.4.7 2.3 2.1 2.7 4.1" /></I>;
export const IconHome = (p) => <I {...p}><path d="M4 11.5L12 4l8 7.5M6.5 9.8V20h11V9.8" /></I>;
export const IconPlus = (p) => <I {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 8.5v7M8.5 12h7" /></I>;
export const IconList = (p) => <I {...p}><path d="M8.5 6h12M8.5 12h12M8.5 18h12" /><circle cx="4.5" cy="6" r="1.1" fill="currentColor" stroke="none" /><circle cx="4.5" cy="12" r="1.1" fill="currentColor" stroke="none" /><circle cx="4.5" cy="18" r="1.1" fill="currentColor" stroke="none" /></I>;
export const TYPE_ICONS = { leakage: IconDrop, no_supply: IconBan, flooding: IconRain, contaminated: IconFlask, illegal: IconTruck };
export const IconLocate = (p) => (
  <I {...p}><circle cx="12" cy="12" r="3.2" /><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3" /><circle cx="12" cy="12" r="7.5" /></I>
);
export const IconExternal = (p) => (
  <I {...p}><path d="M14 4h6v6M20 4L11 13M9 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3" /></I>
);
