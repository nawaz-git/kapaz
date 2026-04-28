import { Suspense } from "react";

import { AuthCard } from "@/components/auth";
import { Container } from "@/components/layout";
import { Skeleton } from "@/components/ui";

export default function RegisterPage() {
  return (
    <Suspense fallback={<AuthFallback />}>
      <AuthCard mode="register" />
    </Suspense>
  );
}

function AuthFallback() {
  return (
    <Container className="py-8 sm:py-12">
      <Skeleton className="h-96 w-full" />
    </Container>
  );
}
