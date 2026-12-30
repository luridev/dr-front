import type { DrInputBaseAria, DrInputType } from '@/index';

export type DrInputBaseContractProps = {
  inputId?: string;
  inputClass?: string;
  type?: DrInputType;
  aria?: DrInputBaseAria;
  mirrorAria?: DrInputBaseAria;
  mirrorLabel?: string;
  disabled?: boolean;
  readonly?: boolean;
  message?: string;
  reject?: boolean;
  autoAdvance?: boolean;
};
