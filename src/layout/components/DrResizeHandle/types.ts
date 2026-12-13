export type DrResizeHandleOrientation = 'vertical' | 'horizontal';
export type DrResizeHandleSide = 'start' | 'end';

export type DrResizeHandleAria = {
  ariaLabel: string;
  ariaControls: string;
};

export type DrResizeHandleProps = {
  value: number;
  min: number;
  max: number;
  step?: number | undefined;
  orientation?: DrResizeHandleOrientation | undefined;
  side?: DrResizeHandleSide | undefined;
  disabled?: boolean;
  aria: DrResizeHandleAria;
};

export type DrResizeHandleEmits = {
  preview: [value: number | null];
  change: [value: number];
};

export type ResizeGesture = {
  pointerId: number;
  origin: number;
  direction: number;
  initial: number;
  value: number;
};
