import { useCallback } from 'react';
import { useTranslation } from '@/i18n';
import { SheetHost } from '@/sheets/SheetHost';
import { titleKey, type SheetId } from '@/sheets/sheetStack';
import { SHEET_CONTENT } from '@/sheets/registry';
import { Pictogram } from '@/brand/Pictogram';
import { bedtimeOn } from '@/engine/daily';
import { formatTime } from '@/i18n/format';
import { currentLang } from '@/i18n';
import { DoseProvider, useDose } from '@/state/store';
import { Launch, useLaunch } from '@/screen/Launch';
import { Screen } from '@/screen/Screen';
import { Toast } from '@/screen/Toast';
import { UpdatePrompt } from '@/screen/UpdatePrompt';
import { useLayout } from '@/ui/useLayout';

function Shell() {
  const { t } = useTranslation();
  const dose = useDose();
  const layout = useLayout();
  const launching = useLaunch(dose.ready);
  const { intakes, sheetArg, settings, day } = dose;
  const render = useCallback(
    (id: SheetId) => {
      const Content = SHEET_CONTENT[id];
      const key = titleKey(id);
      const edited = id === 'edit' ? intakes.find((i) => i.id === sheetArg) : undefined;
      const title = edited
        ? edited.name
        : key
          ? t(key, { time: formatTime(bedtimeOn(day, settings.bedtime), currentLang()), n: typeof sheetArg === 'number' ? sheetArg + 1 : 1 })
          : '';
      return { title, content: <Content />, icon: edited ? <Pictogram id={edited.drinkId} size={20} /> : undefined };
    },
    [t, intakes, sheetArg, settings.bedtime, day],
  );
  if (!dose.ready) return <Launch />;
  return (
    <>
      <div inert={launching} style={{ display: 'contents' }}>
      <Screen />
      <Toast toast={dose.toast} hidden={dose.sheets.length > 0} raised={false} onDismiss={dose.dismissToast} />
      <UpdatePrompt />
      <SheetHost stack={dose.sheets} onBack={dose.backSheet} onCloseAll={dose.closeSheets} render={render} layout={layout} />
      </div>
      {launching && <Launch ready />}
    </>
  );
}

export function App() {
  return (
    <DoseProvider>
      <Shell />
    </DoseProvider>
  );
}
