import {Store, useStore} from 'pocket-state';
import {
  FieldError,
  FormState,
  FormStoreControl,
  FormValue,
} from '../models/type';

export function useFieldError<T extends FormValue, K extends keyof T>(
  control: FormStoreControl<T>,
  name: K,
) {
  return useStore(
    (control as any)._store as Store<FormState<T>>,
    s => s.errors && (s.errors[name] as FieldError[] | FieldError | undefined),
  );
}
