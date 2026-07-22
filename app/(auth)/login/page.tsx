import { Suspense } from "react";

import { LoginForm } from "../_components/login-form";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      {/* LoginForm reads useSearchParams for the callbackUrl, which needs a
          Suspense boundary during prerender. */}
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
