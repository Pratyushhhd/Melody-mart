import { Suspense } from "react";
import LoginForm from "./LoginForm";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto flex min-h-[60vh] items-center justify-center px-4 py-10">
          <p className="text-zinc-400">Loading...</p>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
