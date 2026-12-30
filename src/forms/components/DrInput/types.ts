import type { DrControlFieldProps } from '@/forms/components/DrControl/types';
import type { DrInputAria, DrInputBaseEmits, DrInputBaseExposed, DrInputBaseProps } from '@/forms/components/DrInputBase/types';

export type { DrInputAria, DrInputType } from '@/forms/components/DrInputBase/types';

export type DrInputProps = DrControlFieldProps & Omit<DrInputBaseProps, 'id' | 'aria' | 'disabled'> & {
  aria?: DrInputAria | undefined;
};

export type DrInputEmits = Pick<DrInputBaseEmits, 'focus' | 'blur' | 'limitExceeded' | 'keydown' | 'wheel'>;

export type DrInputExposed = Omit<DrInputBaseExposed, 'element'>;
