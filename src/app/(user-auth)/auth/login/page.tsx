import { Suspense } from "react";
import { LoaderCircle } from "lucide-react";
import { AuthPage } from "@/features/auth/components/AuthPage";

function AuthPageFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] dark:bg-[#09090B]">
      <LoaderCircle className="size-6 animate-spin text-[#0284C7]" aria-label="Loading sign in page" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthPageFallback />}>
      <AuthPage />
    </Suspense>
  );
}
