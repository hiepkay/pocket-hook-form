import type {
  CreateOptions,
  FieldError,
  FieldRef,
  FormErrors,
  FormState,
  FormStoreControl,
  FormValue,
  InternalFieldRefHandle,
} from '../models/type';
import {runValidators} from '../utils/validate';
import deepEqual from '../utils/deepEqual';
import {createStore, Store} from 'pocket-state';

export function createFormControl<T extends FormValue>(
  opts: CreateOptions<T>,
): FormStoreControl<T> {
  const {
    defaultValues,
    mode = 'onSubmit',
    criteriaMode = 'firstError',
    rules = {},
  } = opts;

  const fields = new Map<keyof T, FieldRef<InternalFieldRefHandle>>();

  const store: Store<FormState<T>> = createStore<FormState<T>>(
    {
      values: {...defaultValues},
      errors: undefined,
      touched: {},
      dirty: {},
      submitting: false,
    },
    [],
    deepEqual,
  );

  const optionsStore = createStore<CreateOptions<T>>({
    defaultValues,
    mode,
    criteriaMode,
    rules,
  });

  const read = () => store.getValue();

  function validateField<K extends keyof T>(name: K): void {
    const s = read();
    const {criteriaMode: cm, rules: r} = getStoreOptions();
    const val = s.values[name];
    if (!r) return;
    const v = runValidators(val, s.values, r[name], cm);
    store.setValue(d => {
      const nextErrors = {...d.errors} as FormErrors<T>;
      if (!v) delete nextErrors[name];
      else nextErrors[name] = v;
      return {errors: nextErrors} as Partial<FormState<T>>;
    });
  }

  function setValue<K extends keyof T>(
    name: K,
    value: T[K],
    options?: {validate?: boolean; markDirty?: boolean},
  ) {
    const {mode} = getStoreOptions();
    const validate = options?.validate ?? mode === 'onChange';
    const markDirty = options?.markDirty ?? true;

    store.setValue(d => ({
      values: {...(d.values as T), [name]: value} as T,
      dirty: markDirty ? {...d.dirty, [name]: true} : d.dirty,
    }));

    if (validate) validateField(name);
  }

  function getField<K extends keyof T>(name: K): T[K] {
    return store.getValue('values')[name];
  }

  // function getValues(): T {
  //   return store.getValue('values');
  // }
  function getValues(name?: undefined): T;
  function getValues<TFieldName extends keyof T>(
    name: TFieldName,
  ): T[TFieldName];
  function getValues(name?: keyof T) {
    const all = store.getValue('values') as T;
    return name === undefined ? all : all[name];
  }

  function setError<K extends keyof T>(name: K, error: FieldError) {
    store.setValue(
      d => ({errors: {...d.errors, [name]: error}} as Partial<FormState<T>>),
    );
  }
  function setErrors(errors: FormErrors<T>) {
    store.setValue(
      d => ({errors: {...d.errors, ...errors}} as Partial<FormState<T>>),
    );
  }
  function resetErrors() {
    store.setValue({errors: undefined} as Partial<FormState<T>>);
  }
  function clearErrors<K extends keyof T>(...names: K[]) {
    store.setValue(d => {
      const next = {...d.errors};
      for (const n of names) delete next[n as string];
      return {errors: next} as Partial<FormState<T>>;
    });
  }

  function addRef(name: keyof T, ref: FieldRef) {
    fields.set(name, ref ?? null);
  }

  function removeRef(name: keyof T) {
    fields.delete(name);
  }

  function getRef<R extends InternalFieldRefHandle>(
    name: keyof T,
  ): FieldRef<R> {
    return (fields.get(name) ?? null) as FieldRef<R>;
  }

  function focus(name: keyof T) {
    const ref = getRef(name);
    if (!ref) return;
    ref.focus ? ref.focus?.() : ref.open?.();
  }

  function reset(next?: Partial<T>) {
    const {defaultValues} = getStoreOptions();
    store.reset({
      values: {...defaultValues, ...next} as T,
      errors: undefined,
      touched: {},
      dirty: {},
      submitting: false,
    });
  }

  function handleSubmit(submitter: (values: T) => void | Promise<void>) {
    return async (e?: any): Promise<void> => {
      e?.preventDefault?.();
      const storeValues = read();

      (Object.keys(storeValues.values) as (keyof T)[]).forEach(k =>
        validateField(k),
      );

      const errs = store.getValue('errors');
      if (errs && Object.keys(errs).length > 0) {
        const firstKey = Object.keys(errs)[0] as keyof T | undefined;
        if (firstKey) focus(firstKey);
        return;
      }

      store.setValue({submitting: true} as Partial<FormState<T>>);
      try {
        await submitter(store.getValue('values'));
      } finally {
        store.setValue({submitting: false} as Partial<FormState<T>>);
      }
    };
  }

  function setTouched<K extends keyof T>(name: K, touched = true) {
    store.setValue(
      s =>
        ({
          touched: {...s.touched, [name]: touched},
        } as Partial<FormState<T>>),
    );
  }
  function resetTouched() {
    store.setValue({touched: {}} as Partial<FormState<T>>);
  }

  function getStoreOptions() {
    return optionsStore.getValue();
  }

  function updateOptions(next: Partial<CreateOptions<T>>) {
    optionsStore.setValue(prev => {
      const merged: CreateOptions<T> = {
        defaultValues: (next.defaultValues ?? defaultValues) as T,
        mode: next.mode ?? mode,
        criteriaMode: next.criteriaMode ?? criteriaMode,
        rules: next.rules ? {...(rules ?? {}), ...next.rules} : rules,
      };
      return merged;
    });
  }

  const api: FormStoreControl<T> = {
    addRef,
    removeRef,
    getRef,
    setValue,
    getField,
    getValues,
    setError,
    setErrors,
    resetErrors,
    clearErrors,
    focus,
    handleSubmit,
    reset,
    setTouched,
    resetTouched,
    getStoreOptions,
    updateOptions,
    subscribe: store.subscribe,
  };

  const controller = Object.assign(api, {
    _store: store,
    validateField,
    getStoreOptions,
    updateOptions,
  }) as FormStoreControl<T> & {
    _store: Store<FormState<T>>;
    validateField: typeof validateField;
  };

  return controller;
}
