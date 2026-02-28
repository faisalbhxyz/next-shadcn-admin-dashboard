import Image from "next/image";
import { Suspense } from "react";

import { LoginForm } from "../../_components/login-form";

export default function LoginV1() {
  return (
    <div className="flex h-dvh">
      <div className="hidden bg-primary lg:block lg:w-1/3">
        <div className="flex h-full flex-col items-center justify-center p-12 text-center">
          <div className="space-y-6">
            <Image
              src="/moass-logo.png"
              alt="MOASS"
              width={120}
              height={48}
              className="mx-auto h-12 w-auto object-contain text-primary-foreground"
            />
            <div className="space-y-2">
              <h1 className="font-light text-5xl text-primary-foreground">Hello again</h1>
              <p className="text-primary-foreground/80 text-xl">Login to continue</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex w-full items-center justify-center bg-background p-8 lg:w-2/3">
        <div className="w-full max-w-md space-y-10 py-24 lg:py-32">
          <div className="space-y-4 text-center">
            <Image
              src="/moass-logo.png"
              alt="MOASS"
              width={140}
              height={56}
              className="mx-auto h-14 w-auto object-contain invert"
            />
            <div className="font-medium tracking-tight">Login</div>
            <div className="mx-auto max-w-xl text-muted-foreground">
              Welcome back. Enter your email and password to continue.
            </div>
          </div>
          <div className="space-y-4">
            <Suspense
              fallback={
                <div className="space-y-4">
                  <div className="bg-muted h-10 w-full animate-pulse rounded-md" />
                  <div className="bg-muted h-10 w-full animate-pulse rounded-md" />
                </div>
              }
            >
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
