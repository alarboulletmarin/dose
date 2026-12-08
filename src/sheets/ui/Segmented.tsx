import { useId, type CSSProperties } from 'react';
import './Segmented.css';

type Props<T extends string | number> = {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

// Vrais boutons radio : les flèches et l'annonce viennent du navigateur.
export function Segmented<T extends string | number>({ label, options, value, onChange }: Props<T>) {
  const name = useId();
  const style = { '--n': options.length, '--i': options.findIndex((o) => o.value === value) } as CSSProperties;
  return (
    <div className="segmented" role="radiogroup" aria-label={label} style={style}>
      <span className="segmented__thumb" aria-hidden="true" />
      {options.map((o) => (
        <label key={o.value} className="segmented__option">
          <input type="radio" name={name} checked={o.value === value} onChange={() => onChange(o.value)} />
          <span>{o.label}</span>
        </label>
      ))}
    </div>
  );
}
