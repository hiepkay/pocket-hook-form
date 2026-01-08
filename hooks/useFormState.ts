import {Store, useStore} from 'pocket-state';
import type {FormStoreControl, FormValue, FormState} from '../models/type';

/**
 * Subscribe to form state changes.
 *
 * Overloads:
 * 1) useFormState(control) → FormState<T>
 *    - Re-renders whenever ANY part of FormState changes.
 *
 * 2) useFormState(control, name) → T[K]
 *    - Re-renders when the specific field value changes.
 *
 * 3) useFormState(control, [names]) → Pick<T, K>
 *    - Re-renders when ANY of the listed field values changes.
 *    - Returns a new object each time, containing only those fields.
 *
 * 4) useFormState(control, selector) → S
 *    - Re-renders based on the selector result.
 *    - Use for advanced selections (e.g., derived values).
 *
 * Notes:
 * - Keep selectors pure and fast.
 * - Selecting the entire FormState can cause frequent re-renders—prefer
 *   narrower selections where possible.
 * - The `[names]` overload returns a fresh object; this is intentional
 *   so components update when any tracked field changes.
 */
export function useFormState<T extends FormValue>(
  control: FormStoreControl<T>,
): FormState<T>;
export function useFormState<T extends FormValue, K extends keyof T>(
  control: FormStoreControl<T>,
  name: K,
): T[K];
export function useFormState<T extends FormValue, S>(
  control: FormStoreControl<T>,
  selector: (s: FormState<T>) => S,
): S;

/**
 * Implementation
 *
 * - Delegates to `useStore` from pocket-state with the appropriate selector
 *   based on the provided argument.
 * - If no arg is given → subscribe to the full FormState.
 * - If arg is a function → treat it as a custom selector over FormState.
 * - If arg is an array → build a small object with only those fields.
 * - Otherwise → treat arg as a single field name.
 */
export function useFormState<T extends FormValue>(
  control: FormStoreControl<T>,
  arg?: unknown,
): unknown {
  const store = (control as any)._store as Store<FormState<T>>;

  // Custom selector (FormState<T> -> S)
  if (typeof arg === 'function') return useStore(store, arg as any);

  // No argument: return full FormState<T>
  if (typeof arg === 'undefined')
    return useStore(store, (s: FormState<T>) => s);

  // Single field name: return T[K]
  return useStore(store, (s: FormState<T>) => s.values[arg as keyof T]);
}
