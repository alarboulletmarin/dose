import { useTranslation, currentLang } from '@/i18n';
import { formatTime } from '@/i18n/format';
import { drinkName, getBeverage } from '@/data/beverages';
import { useDose } from './store';
import { setDraft } from './addDraft';
import { toast } from '@/toast';

/** Durée du tick accent sur la nouvelle prise. */
const FRESH_MS = 1600;
let key = 0;
let timer: ReturnType<typeof setTimeout> | undefined;

/** Le seul chemin d'ajout : raccourci, feuille Ajouter et glisser-déposer. `at` null = maintenant. */
export function useAddDrink() {
  const { t } = useTranslation();
  const dose = useDose();
  return (drinkId: string, at: number | null) => {
    const drink = getBeverage(drinkId);
    if (!drink) return;
    const name = drinkName(drinkId, t);
    const takenAt = at ?? Date.now();
    const created = dose.addIntake({ drinkId, name, mg: drink.mg, takenAt });
    if (at === null) dose.goToday();
    navigator.vibrate?.(8);
    setDraft({ fresh: { drinkId, at: takenAt, key: ++key } });
    clearTimeout(timer);
    timer = setTimeout(() => setDraft({ fresh: null }), FRESH_MS);
    const text = at === null ? t('toast.added', { drink: name }) : t('toast.addedAt', { drink: name, time: formatTime(at, currentLang()) });
    toast({
      text,
      // la même prise de suite : un seul toast « ×n »
      group: `${drinkId}|${text}`,
      drinkId,
      action: 'undo',
      ms: 5000,
      undo: () => {
        dose.removeIntakes([created.id]);
        setDraft({ fresh: null });
      },
    });
  };
}
