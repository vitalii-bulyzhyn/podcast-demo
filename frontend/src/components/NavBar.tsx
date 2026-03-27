"use client";

import Link from "next/link";
import { useSession } from "@/lib/session";

export function NavBar() {
  const { session } = useSession();

  return (
    <nav>
      <Link href="/" className="brand">
        Event App
      </Link>
      {session ? (
        <>
          <Link href="/">Home</Link>
          <Link href="/org/events">Organizer</Link>
          <Link href="/staff/checkin">Staff</Link>
        </>
      ) : null}
      <div style={{ marginLeft: "auto" }} />
      {!session ? null : <span style={{ fontWeight: 700 }}>{session.role} #{session.userId}</span>}
      {!session ? <Link href="/auth" className="btn btn-primary">Sign in / Sign up</Link> : null}
    </nav>
  );
}
