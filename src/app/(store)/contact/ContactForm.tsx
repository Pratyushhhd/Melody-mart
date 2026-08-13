"use client";

import { FormEvent, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Mail, MapPin, Phone } from "lucide-react";
import { getEmailValidationError, INVALID_EMAIL_MESSAGE } from "@/lib/email-validation";

const contactDetails = [
  {
    icon: MapPin,
    label: "Location",
    value: "Kathmandu, Nepal",
  },
  {
    icon: Phone,
    label: "Phone",
    value: "+977 9800000000",
  },
  {
    icon: Mail,
    label: "Email",
    value: "hello@pmusic.com.np",
  },
];

export default function ContactForm() {
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(
    () => searchParams.get("body") ?? ""
  );
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError("");

    const emailError = getEmailValidationError(email);
    if (emailError) {
      setError(emailError);
      return;
    }

    const subject =
      searchParams.get("subject") ?? `Contact from ${name}`;
    const mailSubject = encodeURIComponent(subject);
    const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);

    window.location.href = `mailto:hello@pmusic.com.np?subject=${mailSubject}&body=${body}`;
    setSent(true);
  };

  return (
    <>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {contactDetails.map((detail) => (
          <div key={detail.label} className="glass-panel p-5">
            <detail.icon className="mb-3 h-5 w-5 text-purple-400" />
            <p className="text-sm text-zinc-400">{detail.label}</p>
            <p className="mt-1 font-medium">{detail.value}</p>
          </div>
        ))}
      </div>

      <form className="glass-panel mt-8 space-y-4 p-6" onSubmit={handleSubmit}>
        {sent && (
          <p className="rounded-lg border border-green-500/30 bg-green-500/10 px-3 py-2 text-sm text-green-200">
            Your email app should open shortly. If it does not, email us at
            hello@pmusic.com.np.
          </p>
        )}

        {error && (
          <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}

        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-medium">
            Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="w-full rounded-lg border border-white/10 bg-black/40 px-4 py-2 outline-none focus:border-purple-500"
            placeholder="Your name"
            required
          />
        </div>
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(event) => {
              const value = event.target.value;
              setEmail(value);
              if (error === INVALID_EMAIL_MESSAGE && !getEmailValidationError(value)) {
                setError("");
              }
            }}
            className="w-full rounded-lg border border-white/10 bg-black/40 px-4 py-2 outline-none focus:border-purple-500"
            placeholder="you@example.com"
            required
          />
        </div>
        <div>
          <label htmlFor="message" className="mb-2 block text-sm font-medium">
            Message
          </label>
          <textarea
            id="message"
            name="message"
            rows={4}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            className="w-full rounded-lg border border-white/10 bg-black/40 px-4 py-2 outline-none focus:border-purple-500"
            placeholder="How can we help?"
            required
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-purple-600 px-4 py-2 font-medium transition-colors hover:bg-purple-500"
        >
          Send Message
        </button>
      </form>
    </>
  );
}
