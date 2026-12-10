import { useTranslation } from '@/i18n';
import { toast } from '@/toast';
import { useDose } from './store';

export function useDeleteIntakes() {
  const dose = useDose();
  const { t } = useTranslation();
  return (ids: string[]) => {
    const removed = dose.removeIntakes(ids);
    if (!removed.length) return;
    navigator.vibrate?.(8);
    dose.closeSheets();
    toast({
      text: removed.length === 1 ? t('toast.deleted', { drink: removed[0]!.name }) : t('toast.deletedMany', { n: removed.length }),
      drinkId: removed.length === 1 ? removed[0]!.drinkId : undefined,
      action: 'undo',
      ms: 6000,
      undo: () => dose.restoreIntakes(removed),
    });
  };
}
