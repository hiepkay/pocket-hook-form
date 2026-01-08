import {useEffect, useState} from 'react';
import {createFormControl} from '../cores/create-controller';
import {CreateOptions, FormValue} from '../models/type';

export function useForm<T extends FormValue>(option: CreateOptions<T>) {
  const [form] = useState(() => createFormControl(option));
  useEffect(() => {
    return () => {
      form.reset();
      form.updateOptions({});
    };
  }, []);
  return Object.assign(form, {control: form});
}
