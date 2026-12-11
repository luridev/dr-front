export type DrMessageVariant = 'info' | 'success' | 'warning' | 'error';

export type DrMessageData = Readonly<{
  variant: DrMessageVariant;
  title?: string | undefined;
  message: string;
  note?: string | undefined;
}>;

export type DrErrorMessageData = DrMessageData &
  Readonly<{
    variant: 'error';
  }>;
