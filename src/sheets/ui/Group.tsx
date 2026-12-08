import type { ReactNode } from 'react';
import { ChevronSmall } from '@/ui/icons';
import './Group.css';

export const Group = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`group ${className}`}>{children}</div>
);

export const Heading = ({ children }: { children: ReactNode }) => <h3 className="group-heading">{children}</h3>;

export const Note = ({ children }: { children: ReactNode }) => <p className="group-note">{children}</p>;

type RowProps = { label: ReactNode; meta?: ReactNode; onClick: () => void; ariaLabel?: string };

export const Row = ({ label, meta = <ChevronSmall />, onClick, ariaLabel }: RowProps) => (
  <button type="button" className="row" onClick={onClick} aria-label={ariaLabel}>
    <span className="row__label">{label}</span>
    <span className="row__meta">{meta}</span>
  </button>
);
