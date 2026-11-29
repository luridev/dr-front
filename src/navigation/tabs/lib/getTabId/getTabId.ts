import { encodeTabKey } from '@/navigation/tabs/lib/encodeTabKey/encodeTabKey';

export function getTabId(switcherId: string, panelId: string): string {
  return `${switcherId}-tab-${encodeTabKey(panelId)}`;
}
