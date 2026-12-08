import KeystaticApp from "./keystatic";

export const metadata = { title: "Edit my website", robots: { index: false, follow: false } };

// The editor lives at /keystatic (and /admin redirects here).
export default function KeystaticLayout() {
  return (
    <html lang="en">
      <body>
        <KeystaticApp />
      </body>
    </html>
  );
}
