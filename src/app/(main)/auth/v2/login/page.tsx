import Image from "next/image";
import { Globe } from "@/components/icons";
import { Suspense } from "react";

import { APP_CONFIG } from "@/config/app-config";

import { LoginForm } from "../../_components/login-form";

export default function LoginV2() {
  return (
    <>
      <div className="mx-auto flex w-full flex-col justify-center space-y-8 sm:w-[350px]">
        <div className="space-y-4 text-center">
          <Image
            src="/moass-logo.png"
            alt="MOASS"
            width={120}
            height={48}
            className="mx-auto h-12 w-auto object-contain invert"
          />
          <div className="space-y-2">
            <h1 className="font-medium text-3xl">Login to your account</h1>
          <p className="text-muted-foreground text-sm">Please enter your details to login.</p>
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

      <div className="absolute bottom-5 flex w-full justify-between px-10">
        <div className="text-sm">{APP_CONFIG.copyright}</div>
        <div className="flex items-center gap-1 text-sm">
          <Globe className="size-4 text-muted-foreground" />
          ENG
        </div>
      </div>
    </>
  );
}
