import { pictogramPath } from './drinks';
import './Pictogram.css';

type Props = { id: string; size?: number; title?: string };

export function Pictogram({ id, size = 16, title }: Props) {
  return (
    <svg
      className="pictogram"
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      fill="currentColor"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path d={pictogramPath(id)} />
    </svg>
  );
}
