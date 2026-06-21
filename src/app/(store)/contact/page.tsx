import { Suspense } from "react";
import ContactForm from "./ContactForm";

export default function ContactPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold md:text-4xl">Contact Us</h1>
      <p className="mt-2 text-zinc-400">
        Have a question about an instrument or order? Reach out anytime.
      </p>

      <Suspense
        fallback={
          <p className="mt-8 text-zinc-400">Loading contact form...</p>
        }
      >
        <ContactForm />
      </Suspense>
    </div>
  );
}
