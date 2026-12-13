"use client";

const phone = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "255768799110").replace(/[^0-9]/g, "");
const message = encodeURIComponent("Hello ADVORA, I would like to know more about your platform.");

export default function WhatsAppButton() {
  if (!phone) return null;
  return <a
    href={`https://wa.me/${phone}?text=${message}`}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Chat with ADVORA on WhatsApp"
    title="Chat with us on WhatsApp"
    className="fixed bottom-5 right-5 z-[80] grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_8px_28px_rgba(20,160,80,.35)] transition hover:-translate-y-1 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#25D366] sm:bottom-7 sm:right-7 sm:h-16 sm:w-16"
  >
    <svg viewBox="0 0 32 32" aria-hidden="true" className="h-8 w-8 fill-current">
      <path d="M16.04 3.2A12.72 12.72 0 0 0 5.12 22.45L3.4 28.7l6.4-1.68A12.72 12.72 0 1 0 16.04 3.2Zm0 23.13c-1.96 0-3.88-.52-5.56-1.51l-.4-.24-3.8 1 .99-3.7-.26-.42a10.4 10.4 0 1 1 9.03 4.87Zm5.72-7.8c-.31-.16-1.84-.91-2.13-1.02-.29-.1-.5-.16-.71.16-.21.31-.81 1.02-.99 1.23-.18.21-.36.24-.67.08-.31-.16-1.31-.48-2.5-1.53-.92-.82-1.54-1.83-1.72-2.14-.18-.31-.02-.48.14-.64.14-.14.31-.36.47-.54.16-.18.21-.31.31-.52.1-.21.05-.39-.03-.55-.08-.16-.71-1.7-.97-2.33-.26-.61-.52-.53-.71-.54l-.6-.01c-.21 0-.55.08-.84.39-.29.31-1.1 1.07-1.1 2.61s1.13 3.03 1.29 3.24c.16.21 2.22 3.39 5.38 4.75.75.32 1.33.52 1.78.66.75.24 1.43.21 1.97.13.6-.09 1.84-.75 2.1-1.49.26-.73.26-1.36.18-1.49-.08-.13-.29-.21-.6-.37Z"/>
    </svg>
  </a>;
}
