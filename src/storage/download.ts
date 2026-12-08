import { exportFileName } from './transfer';
import type { ExportFile } from './types';

export function downloadExport(file: ExportFile): void {
  const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = exportFileName(new Date(file.exportedAt));
  document.body.append(link);
  link.click();
  link.remove();
  // révoquer tout de suite annule le téléchargement sur certains navigateurs
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
