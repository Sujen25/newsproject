import { Suspense } from "react";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";

export function AuthControls() {
  return (
    <div className="flex items-center gap-3">
      <Suspense>
        <Show when="signed-out">
          <SignInButton />
          <SignUpButton>
            <button className="h-9 cursor-pointer rounded-full bg-purple-700 px-4 text-sm font-medium text-white">
              Sign Up
            </button>
          </SignUpButton>
        </Show>
        <Show when="signed-in">
          <UserButton />
        </Show>
      </Suspense>
    </div>
  );
}
