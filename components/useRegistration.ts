import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import type { RegisterResult } from "@/lib/registrations";

/** Sends a registration form without clearing it, so nothing is lost if sending fails. */
export function useRegistration(send: (data: FormData) => Promise<RegisterResult>) {
  const [result, setResult] = useState<RegisterResult | null>(null);
  const [pending, startTransition] = useTransition();
  const message = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (result) message.current?.focus();
  }, [result]);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    const data = new FormData(e.currentTarget);
    setResult(null);
    startTransition(async () => {
      setResult(await send(data).catch((): RegisterResult => "failed"));
    });
  };
  return { result, pending, message, submit };
}
