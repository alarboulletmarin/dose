// Icônes d'interface maison (DESIGN.md §6) : trait 1,5–2 px, currentColor, extrémités arrondies.
type P = { size?: number };
const svg = (size: number, vb: number, children: React.ReactNode) => (
  <svg width={size} height={size} viewBox={`0 0 ${vb} ${vb}`} aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

export const ChevronLeft = ({ size = 14 }: P) => svg(size, 14, <path d="M9 2 4 7l5 5" strokeWidth="1.8" />);
export const ChevronRight = ({ size = 14 }: P) => svg(size, 14, <path d="m5 2 5 5-5 5" strokeWidth="1.8" />);
export const ChevronSmall = ({ size = 11 }: P) => (
  <svg width={(size * 7) / 11} height={size} viewBox="0 0 7 11" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="m1.5 1.5 4 4-4 4" />
  </svg>
);
export const Sliders = ({ size = 18 }: P) =>
  svg(size, 18, <g strokeWidth="1.6"><path d="M2 5h8M14 5h2M2 13h2M8 13h8" /><circle cx="12" cy="5" r="2" /><circle cx="6" cy="13" r="2" /></g>);
export const Bars = ({ size = 18 }: P) => svg(size, 18, <path d="M3.5 15V10M9 15V3.5M14.5 15V7" strokeWidth="2" />);
export const Plus = ({ size = 22 }: P) => svg(size, 22, <path d="M11 3v16M3 11h16" strokeWidth="2.6" />);
export const Close = ({ size = 12 }: P) => svg(size, 12, <path d="m2 2 8 8M10 2l-8 8" strokeWidth="1.8" />);
export const Pencil = ({ size = 16 }: P) => svg(size, 16, <path d="M10.5 2.5l3 3L5 14H2v-3z" strokeWidth="1.6" />);
export const Trash = ({ size = 16 }: P) =>
  svg(size, 16, <path d="M2.5 4h11M6 4V2.5h4V4M4 4l.7 9.5h6.6L12 4M6.6 6.5v4.5M9.4 6.5v4.5" strokeWidth="1.5" />);
export const Moon = ({ size = 18 }: P) => svg(size, 16, <path d="M10.5 2.2A6 6 0 1 0 13.8 9.8 4.8 4.8 0 0 1 10.5 2.2Z" strokeWidth="1.5" />);
export const Info = ({ size = 14 }: P) =>
  svg(size, 14, <g><circle cx="7" cy="7" r="6" strokeWidth="1.3" /><path d="M7 6.3v3.6M7 4.2v.1" strokeWidth="1.5" /></g>);
export const ExternalArrow = ({ size = 12 }: P) => svg(size, 12, <path d="M4 2h6v6M10 2 2.5 9.5" strokeWidth="1.6" />);
export const Clock = ({ size = 14 }: P) =>
  svg(size, 14, <g strokeWidth="1.4"><circle cx="7" cy="7" r="6" /><path d="M7 3.6V7l2.2 1.4" /></g>);
