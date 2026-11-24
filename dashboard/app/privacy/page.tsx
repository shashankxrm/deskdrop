import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 animate-rise px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">Privacy</h1>
      <div className="mt-6 space-y-4 text-base leading-relaxed text-muted">
        <p>
          deskdrop identifies you as a pairing chain of devices, not an email or password. A device token is stored as
          HMAC-SHA256 on the server. The dashboard keeps that token in an httpOnly cookie, not in localStorage.
        </p>
        <ul className="list-disc space-y-2 pl-5 marker:text-accent">
          <li>We store the URL (and optional title) you share, until you ack or 30 days after delivery, then purge.</li>
          <li>We log request ids and JSON access logs. No advertising SDKs in this app.</li>
          <li>Delete account removes your user row and cascaded devices, codes, and links.</li>
          <li>Unpair revokes that device immediately; the next pull or page load is 401.</li>
        </ul>
        <p>
          <Link href="/" className="text-accent underline-offset-4 hover:underline">
            Back
          </Link>
        </p>
      </div>
    </main>
  );
}
