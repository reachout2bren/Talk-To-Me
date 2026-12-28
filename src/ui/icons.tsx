const icon = (d: React.ReactNode) => () => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
export const Sound = icon(<><path d="M4 9.5v5h3.5L12 19V5L7.500 9.500z" /><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11" /></>);
export const Stop = icon(<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />);
export const Mic = icon(<><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>);
export const Send = icon(<path d="M4 12h15M13 6l6 6-6 6" />);
export const Back = icon(<path d="M20 12H5M11 6l-6 6 6 6" />);
export const Close = icon(<path d="M6 6l12 12M18 6L6 18" />);
export const Down = icon(<path d="M6 9l6 6 6-6" />);
export const Gear = icon(<><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></>);
