"use client";

import { useEffect, useRef } from "react";

interface EsewaRedirectFormProps {
  action: string;
  params: Record<string, string>;
}

/**
 * Renders eSewa's required hidden POST form and submits it once, automatically,
 * sending the browser to the eSewa payment page.
 */
export default function EsewaRedirectForm({
  action,
  params,
}: EsewaRedirectFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const submittedRef = useRef(false);

  useEffect(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    console.log("[ESEWA] Submitting payment form to eSewa");
    formRef.current?.submit();
  }, []);

  return (
    <form ref={formRef} action={action} method="POST" className="hidden">
      {Object.entries(params).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} readOnly />
      ))}
    </form>
  );
}
