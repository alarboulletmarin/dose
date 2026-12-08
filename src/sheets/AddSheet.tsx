import { useLayoutEffect, useState, type CSSProperties } from 'react';
import { useTranslation, currentLang } from '@/i18n';
import { formatMg, formatTime, formatApproxMg } from '@/i18n/format';
import { Pictogram } from '@/brand/Pictogram';
import { BEVERAGES, drinkName, getBeverage, type Category } from '@/data/beverages';
import { bedtimeOn } from '@/engine/daily';
import { amountAt, peakOf } from '@/engine/model';
import { simulate } from '@/engine/series';
import { pickBounds, stepTime, STEP_MS } from '@/chart/pick';
import { useDrinkDrag } from '@/chart/useDrinkDrag';
import { useDose } from '@/state/store';
import { setDraft, useAddDraft } from '@/state/addDraft';
import { useAddDrink } from '@/state/useAddDrink';
import { Plus } from '@/ui/icons';
import './AddSheet.css';

const CATEGORIES: readonly Category[] = ['coffee', 'tea', 'energy'];

export function AddSheet() {
  return <AddForm />;
}

export function AddForm() {
  const { t } = useTranslation();
  const lang = currentLang();
  const dose = useDose();
  const add = useAddDrink();
  const { at, drinkId } = useAddDraft();
  const { handlers, swallowsClick } = useDrinkDrag();
  const [category, setCategory] = useState<Category>('coffee');
  // chaque ouverture repart sans boisson choisie
  useLayoutEffect(() => setDraft({ drinkId: null }), []);

  const { intakes, settings, day, now } = dose;
  const params = { halfLifeH: settings.halfLifeH };
  const bounds = pickBounds(day, now);
  const time = at ?? now;
  const earlier = stepTime(time, -1, bounds);
  const later = stepTime(time, 1, bounds);
  // revenir sur « maintenant » à la minute près efface l'heure choisie
  const choose = (next: number) => setDraft({ at: Math.abs(next - now) < 60_000 ? null : next });

  const minutes = Math.round((time - now) / 60_000);
  const relative =
    at === null || minutes === 0
      ? t('add.pastNow')
      : minutes > 0
        ? t('add.inMinutes', { min: minutes })
        : t('add.agoMinutes', { min: -minutes });

  const drink = drinkId ? getBeverage(drinkId) : undefined;
  const bedAt = bedtimeOn(day, settings.bedtime);
  const sim = drink ? simulate(intakes, { mg: drink.mg, takenAt: time }, bedAt, params, 1) : null;
  let peak: { mg: string; time: string } | null = null;
  if (drink) {
    const peakAt = time + peakOf(drink.mg, params).tMaxH * 3_600_000;
    const total = amountAt([...intakes, { mg: drink.mg, takenAt: time }], peakAt, params);
    peak = { mg: `≈ ${formatMg(total)}`, time: formatTime(Math.round(peakAt / STEP_MS) * STEP_MS, lang) };
  }

  const cta = !drink
    ? t('add.pick')
    : at === null
      ? t('add.cta', { drink: drinkName(drink.id, t) })
      : t(at > now ? 'add.ctaPlan' : 'add.ctaAt', { time: formatTime(at, lang) });

  return (
    <>
      <div className="add__cats" role="group" aria-label={t('add.cat.label')} style={{ '--cat': CATEGORIES.indexOf(category) } as CSSProperties}>
        <span className="add__thumb" aria-hidden="true" />
        {CATEGORIES.map((c) => (
          <button key={c} type="button" className="add__cat" aria-pressed={c === category} onClick={() => setCategory(c)}>
            {t(`add.cat.${c}`)}
          </button>
        ))}
      </div>
      <div key={category} className="add__drinks" role="group" aria-label={t('add.drinks')}>
        {BEVERAGES.filter((b) => b.category === category).map((b) => {
          const on = b.id === drinkId;
          const name = t(`drink.${b.id}`);
          return (
            <button
              key={b.id}
              type="button"
              className="add__drink"
              aria-pressed={on}
              data-drink={b.id}
              {...handlers}
              onClick={(e) => {
                if (!swallowsClick(e)) setDraft({ drinkId: on ? null : b.id });
              }}
              onContextMenu={(e) => e.preventDefault()}
            >
              <Pictogram id={b.id} size={20} />
              <span className="add__name">
                {on && <span aria-hidden="true">✓ </span>}
                {t(`drink.${b.id}Short`, { defaultValue: name })}
              </span>
              <span className="add__mg">{b.mg} {t('read.unit')}</span>
            </button>
          );
        })}
      </div>
      <div className="add__time">
        <span className="add__time-label">{t('add.time')}</span>
        <div className="add__stepper">
          <button type="button" className="add__step" aria-label={t('add.minus15')} aria-disabled={earlier === null} onClick={() => earlier !== null && choose(earlier)}>
            <span>
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M2 7h10" />
              </svg>
            </span>
          </button>
          <span className="add__clock" aria-live="polite">
            <span className="add__hour">{formatTime(time, lang)}</span>
            <span className="add__relative">{relative}</span>
          </span>
          <button type="button" className="add__step" aria-label={t('add.plus15')} aria-disabled={later === null} onClick={() => later !== null && choose(later)}>
            <span>
              <Plus size={14} />
            </span>
          </button>
        </div>
      </div>
      <div className="add__impact" aria-live="polite">
        <p className="add__bed">
          <span>{t('bed.row', { time: formatTime(bedAt, lang) })}</span>
          <span>
            {formatApproxMg(sim ? sim.without : amountAt(intakes, bedAt, params), t)}
            {sim && (
              <>
                <span aria-hidden="true"> → </span>
                <strong>{formatApproxMg(sim.with, t)}</strong>
              </>
            )}
          </span>
        </p>
        <p className="add__detail">
          {sim && peak ? (
            <>
              <span>{t('add.impact', { mg: `+${Math.round(sim.delta)}` })}</span>
              <span>{t('add.peak', peak)}</span>
            </>
          ) : (
            <span>{t('add.pickHint')}</span>
          )}
        </p>
      </div>
      <button
        type="button"
        className="add__cta"
        aria-disabled={!drink}
        onClick={() => {
          if (!drink) return;
          add(drink.id, at);
          setDraft({ at: null, drinkId: null });
          dose.closeSheets();
        }}
      >
        {cta}
      </button>
    </>
  );
}
