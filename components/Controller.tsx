import React from 'react';
import {useController} from '../hooks/useController';
import type {
  FieldRules,
  FormStoreControl,
  FormValue,
  UseControllerReturn,
} from '../models/type';

/**
 * Props for the Controller component.
 *
 * @template T - The overall form value object type.
 * @template K - A key of T (the name of the controlled field).
 */
export type ControllerProps<T extends FormValue, K extends keyof T> = {
  /** Form store returned by createFormControl */
  control: FormStoreControl<T>;

  defaultValue?: T[K];

  /** The name of the field in the form (key of T) */
  name: K;
  /**
   * Field key to focus after submit:
   * - React Native: when `onSubmitEditing` fires (Return/Next key).
   * - Web: when Enter is pressed (handled via `onKeyDown`).
   */
  next?: keyof T;

  /**
   * Render prop that receives control helpers
   * and returns the UI for this field.
   */

  /** Custom rules */
  rules?: FieldRules<T[K], T>;

  render: (args: UseControllerReturn<T, K>) => React.ReactElement | null;
};

/**
 * Thin Controller component – delegates all field wiring to `useController`
 * and simply forwards the returned helpers to the render prop.
 *
 * Responsibilities:
 * - Call `useController` with (control, name, { next }).
 * - Pass the hook result to `render`.
 * - Keep zero internal subscriptions/refs here to avoid duplication.
 */
export function Controller<T extends FormValue, K extends keyof T>({
  control,
  name,
  next,
  rules,
  defaultValue,
  render,
}: ControllerProps<T, K>) {
  const api = useController(control, name, {next, rules, defaultValue});
  return render(api);
}
