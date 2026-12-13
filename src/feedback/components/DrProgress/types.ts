export type DrProgressSize = 'small' | 'medium' | 'large';
export type DrProgressState = 'normal' | 'warning' | 'danger';

export type DrProgressAria = {
  ariaLabel: string;
};

export type DrProgressProps = {
  value?: number | undefined;
  max?: number | undefined;
  size?: DrProgressSize | undefined;
  state?: DrProgressState | undefined;
  aria: DrProgressAria;
};
