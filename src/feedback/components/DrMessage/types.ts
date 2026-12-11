import type { DrMessageData, DrMessageVariant } from '@/feedback/types';

export type DrMessageAria = {
  role?: 'alert' | 'status' | undefined;
};

export type DrMessageProps = Omit<DrMessageData, 'variant'> & {
  variant?: DrMessageVariant | undefined;
  align?: 'start' | 'center' | undefined;
  aria?: DrMessageAria | undefined;
};
