"use client";

import { FormEvent, useState } from "react";

import { createFreeOrder, FreeOrder } from "@/lib/api";

import styles from "./panel.module.css";

type TicketFormProps = {
  eventId: number;
};

export function TicketForm({ eventId }: TicketFormProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FreeOrder | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setResult(null);
    const parsedQuantity = Number(quantity);

    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      setError("Please enter first name, last name, and email.");
      return;
    }

    if (
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity < 1 ||
      parsedQuantity > 10
    ) {
      setError("Please enter a quantity between 1 and 10.");
      return;
    }

    setLoading(true);

    try {
      const payload = await createFreeOrder({
        event_id: eventId,
        quantity: parsedQuantity,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim()
      });
      setResult(payload);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to create free order."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className={styles.stack} onSubmit={onSubmit}>
      <label className={styles.row}>
        <span className={styles.label}>First name</span>
        <input
          className={styles.input}
          value={firstName}
          onChange={(event) => setFirstName(event.target.value)}
          required
        />
      </label>
      <label className={styles.row}>
        <span className={styles.label}>Last name</span>
        <input
          className={styles.input}
          value={lastName}
          onChange={(event) => setLastName(event.target.value)}
          required
        />
      </label>
      <label className={styles.row}>
        <span className={styles.label}>Email</span>
        <input
          className={styles.input}
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </label>
      <label className={styles.row}>
        <span className={styles.label}>Quantity (1-10)</span>
        <input
          className={styles.input}
          type="number"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          min={1}
          max={10}
          step={1}
          required
        />
      </label>
      <button className={styles.button} disabled={loading} type="submit">
        {loading ? "Submitting..." : "Get Free Ticket"}
      </button>
      {result ? (
        <p className={styles.message}>
          Order #{result.id} created with {result.tickets.length} ticket(s).
        </p>
      ) : null}
      {error ? <p className={`${styles.message} ${styles.error}`}>{error}</p> : null}
    </form>
  );
}
