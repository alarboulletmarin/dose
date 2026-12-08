import { dailyIntake } from '@/engine/daily';
import type { Intake } from '@/storage/types';

export function weekIntakes(intakes: readonly Intake[], day: Date) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(day.getFullYear(), day.getMonth(), day.getDate() - 6 + index);
    return { date, mg: dailyIntake(intakes, date) };
  });
}
