// Paani Alert logo: droplet from two arcs (teal = water, ink = city)
// with an orange signal bar + dot. See BRAND.md.
export function LogoMark({ size = 34, dark = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M32 5c-1.8 3.4-16 20.2-16 33a16 16 0 0 0 16 16" stroke="#0E6B7A" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M32 5c1.8 3.4 16 20.2 16 33a16 16 0 0 1-16 16" stroke={dark ? "#F7F5F0" : "#0B1F2A"} strokeWidth="5.5" strokeLinecap="round" />
      <rect x="29.4" y="27" width="5.2" height="14" rx="2.6" fill="#E4572E" />
      <circle cx="32" cy="47.5" r="3" fill="#E4572E" />
    </svg>
  );
}
export const Wordmark = ({ dark = false }) => (
  <span className={`wordmark${dark ? " onDark" : ""}`}><strong>Paani</strong><span>Alert</span></span>
);
export const Logo = ({ size = 32, dark = false }) => (
  <span className="brand"><LogoMark size={size} dark={dark} /><Wordmark dark={dark} /></span>
);
