import type { DrLanguage } from '@/configuration/types';

export type DialogServiceLifecycleProps = {
  active?: boolean;
  ready?: boolean;
  language?: DrLanguage;
};
