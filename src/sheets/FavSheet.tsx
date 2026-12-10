import { useState } from 'react';
import { Pictogram } from '@/brand/Pictogram';
import { BEVERAGES, drinkName, getBeverage, type Category } from '@/data/beverages';
import { useTranslation } from '@/i18n';
import { useDose } from '@/state/store';
import { Group, Note } from './ui/Group';
import { swapShortcut } from './ui/logic';
import { Segmented } from './ui/Segmented';
import './FavSheet.css';
import { Check } from '@/ui/icons';

export function FavSheet() {
  const { t } = useTranslation();
  const { settings, sheetArg, sheets, updateSettings, backSheet, closeSheets } = useDose();
  const slot = sheetArg === 1 || sheetArg === 2 ? sheetArg : 0;
  const current = settings.shortcuts[slot]!;
  const [category, setCategory] = useState<Category>(getBeverage(current)?.category ?? 'coffee');

  const pick = (id: string) => {
    updateSettings({ shortcuts: swapShortcut(settings.shortcuts, slot, id) });
    navigator.vibrate?.(8);
    if (sheets.length > 1) backSheet();
    else closeSheets();
  };

  return (
    <>
      <Note>{t('fav.intro')}</Note>
      <Segmented
        label={t('add.cat.label')}
        options={(['coffee', 'tea', 'energy'] as const).map((c) => ({ value: c, label: t(`add.cat.${c}`) }))}
        value={category}
        onChange={setCategory}
      />
      <Group>
        {BEVERAGES.filter((b) => b.category === category).map((b) => {
          const other = settings.shortcuts.indexOf(b.id);
          return (
            <button key={b.id} type="button" className="row" aria-pressed={b.id === current} onClick={() => pick(b.id)}>
              <span className="row__label">
                <Pictogram id={b.id} size={20} />
                <span className="fav__name">
                  {drinkName(b.id, t)}
                  {other >= 0 && <span>{other === slot ? t('fav.current') : t('fav.swap', { n: other + 1 })}</span>}
                </span>
              </span>
              <span className="row__meta">
                {b.mg} {t('read.unit')}
                <span className="fav__check" aria-hidden="true">
                  {b.id === current && <Check />}
                </span>
              </span>
            </button>
          );
        })}
      </Group>
    </>
  );
}
