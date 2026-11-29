import { encodeTabKey } from '@/navigation/tabs/lib/encodeTabKey/encodeTabKey';

export function getTabPanelId(switcherId: string, panelId: string): string {
  return `${switcherId}-panel-${encodeTabKey(panelId)}`;
}
