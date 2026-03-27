"use client";

import { FormEvent, useState } from "react";

import { useSession } from "@/lib/session";
import styles from "./panel.module.css";

function deriveUser(email: string): { id: number; role: "organizer" | "staff" | "attendee" } {
  const lower = email.toLowerCase();
  if (lower.includes("staff")) return { id: 2, role: "staff" };
  if (lower.includes("organizer") || lower.includes("org")) return { id: 2, role: "organizer" };
  return { id: 1, role: "attendee" };
}

export function SignInForm() {
  const { session, signIn, signOut } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (session) {
    return (
      <div className={styles.stack}>
        <p className={styles.message}>
          Signed in as <strong>{session.role}</strong> #{session.userId}
        </p>
        <button className={styles.button} type="button" onClick={signOut}>
          Sign out
        </button>
      </div>
    );
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Please enter email and password.");
      return;
    }
    const { id, role } = deriveUser(email.trim());
    signIn(id, role);
  }

  return (
    <form className={styles.stack} onSubmit={onSubmit}>
      <label className={styles.row}>
        <span className={styles.label}>Email</span>
        <input
          className={styles.input}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </label>
      <label className={styles.row}>
        <span className={styles.label}>Password</span>
        <input
          className={styles.input}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </label>
      <button className={styles.button} type="submit">
        Sign in / Sign up
      </button>
      {error ? <p className={`${styles.message} ${styles.error}`}>{error}</p> : null}
    </form>
  );
}
