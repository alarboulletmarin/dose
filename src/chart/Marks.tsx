import { useRef, useState } from 'react';
import { Pictogram } from '@/brand/Pictogram';
import { currentLang, useTranslation } from '@/i18n';
import { formatTime } from '@/i18n/format';
import { useDose } from '@/state/store';
import { setDraft } from '@/state/addDraft';
import { useDeleteIntakes } from '@/state/useDeleteIntakes';
import type { Intake } from '@/storage/types';
import { markOffsets, moveMark } from './marksLogic';
import { pickBounds, snap } from './pick';
import './Marks.css';

type Gesture = { id: string; pointer: number; x: number; y: number; moved: boolean; wasSelected: boolean; rect: DOMRect };
export function Marks({ intakes, from, to }: { intakes: Intake[]; from: number; to: number }) {
  const { t } = useTranslation();
  const dose = useDose();
  const remove = useDeleteIntakes();
  const gesture = useRef<Gesture | null>(null);
  const lastTap = useRef<{ id: string; time: number } | null>(null);
  const suppressClick = useRef(false);
  const [keyboard, setKeyboard] = useState(false);
  const bounds = pickBounds(dose.day, dose.now);
  const visible = intakes.filter((i) => i.takenAt >= from && i.takenAt < to);
  const offsets = markOffsets(visible.map((i) => i.takenAt));
  const select = (id: string | null) => { dose.selectIntake(id); setDraft({ at: null }); dose.dismissToast(); };
  const edit = (id: string) => dose.openSheet('edit', id);
  return <div className="marks" data-mark-keyboard={keyboard}>
    {visible.map((intake, index) => {
      const selected = dose.selectedIntakeId === intake.id;
      return <button key={intake.id} type="button" data-mark={intake.id} className="marks__target"
        style={{ left: `clamp(22px, calc(${((intake.takenAt - from) / (to - from)) * 100}% + ${offsets[index]}px), calc(100% - 22px))` }}
        aria-label={t('mark.aria', { drink: intake.name, time: formatTime(intake.takenAt, currentLang()) })}
        aria-pressed={selected}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          setKeyboard(false);
          suppressClick.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          gesture.current = { id: intake.id, pointer: e.pointerId, x: e.clientX, y: e.clientY, moved: false, wasSelected: selected, rect: e.currentTarget.parentElement!.getBoundingClientRect() };
          select(intake.id);
        }}
        onPointerMove={(e) => {
          const g = gesture.current;
          if (!g || g.pointer !== e.pointerId) return;
          if (!g.moved && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 6) return;
          g.moved = true;
          const time = snap(from + ((e.clientX - g.rect.left) / g.rect.width) * (to - from), bounds);
          dose.updateIntake(g.id, { takenAt: time });
        }}
        onPointerUp={(e) => {
          const g = gesture.current;
          if (!g || g.pointer !== e.pointerId) return;
          gesture.current = null;
          if (!g.moved) {
            const previous = lastTap.current;
            if (previous?.id === intake.id && Date.now() - previous.time < 350) { lastTap.current = null; edit(intake.id); }
            else { lastTap.current = { id: intake.id, time: Date.now() }; if (g.wasSelected) select(null); }
          } else lastTap.current = null;
        }}
        onPointerCancel={() => { gesture.current = null; lastTap.current = null; }}
        onClick={(e) => {
          if (e.detail !== 0 || suppressClick.current) { suppressClick.current = false; return; }
          select(selected ? null : intake.id);
        }}
        onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setKeyboard(true); }}
        onKeyDown={(e) => {
          setKeyboard(true);
          suppressClick.current = false;
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault(); select(intake.id);
            dose.updateIntake(intake.id, { takenAt: moveMark(intake.takenAt, e.key === 'ArrowLeft' ? -1 : 1, bounds) });
          } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove([intake.id]); }
          else if (e.key === 'Enter') { e.preventDefault(); edit(intake.id); }
          else if (e.key === 'Escape') { e.preventDefault(); select(null); }
        }}>
        <span className="marks__dot"><Pictogram id={intake.drinkId} size={12} /></span>
      </button>;
    })}
  </div>;
}
