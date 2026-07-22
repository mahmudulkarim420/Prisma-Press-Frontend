/**
 * Shared auth action types and constants.
 *
 * These live OUTSIDE the `"use server"` action file because a Server Action
 * module may only export async functions — no objects, no types. The forms
 * import `AuthState` and `initialAuthState` from here, and the async actions
 * from `authAction.ts`.
 */

/**
 * State shape returned by both `loginAction` and `registerAction` and
 * consumed via `useActionState` in the forms. `success` is the only field
 * the UI strictly needs; `message` powers the toast.
 *
 * `redirectTo` is set on success so the client component can call
 * `router.refresh()` (to re-run server components) then `router.push()`.
 * We do NOT call `redirect()` inside the server action because that causes
 * a soft navigation that skips re-running the root layout's `getMe()`.
 */
export type AuthState = {
  success: boolean;
  message: string;
  redirectTo?: string;
};

/** Initial state passed to `useActionState` before the first submit. */
export const initialAuthState: AuthState = {
  success: false,
  message: "",
};
