"use client";

import { LogIn, LogOut } from "lucide-react";
import { signIn, signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function UserAuthButton() {
  const { data: session, status } = useSession();

  if (!session) {
    return (
      <Button variant="ghost" size="icon" aria-label="Sign in with Google" title="Sign in with Google" disabled={status === "loading"} onClick={() => signIn("google")}>
        <LogIn />
      </Button>
    );
  }

  const { image, name } = session.user ?? {};
  return (
    <div className="flex items-center gap-1">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- hosted by the sign-in provider
        <img src={image} alt={name ?? "Your account"} referrerPolicy="no-referrer" className="size-7 rounded-full object-cover" />
      ) : (
        <span className="grid size-7 place-items-center rounded-full bg-secondary text-xs font-semibold">{name?.[0] ?? "U"}</span>
      )}
      <Button variant="ghost" size="icon" aria-label="Sign out" title="Sign out" onClick={() => signOut()}>
        <LogOut />
      </Button>
    </div>
  );
}
