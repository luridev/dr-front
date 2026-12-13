import type { DrResizeHandleOrientation, DrResizeHandleSide } from '@/layout/components/DrResizeHandle/types';

export type ResizeExample = {
  id: string;
  label: string;
  orientation: DrResizeHandleOrientation;
  side: DrResizeHandleSide;
  value: number;
  min: number;
  max: number;
  disabled: boolean;
  preview?: number | null;
  changes?: number;
};
