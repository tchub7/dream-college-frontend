import "@/app/globals.css";
import { ComingSoonView } from "@/components/ComingSoonView";

export default function RootNotFound() {
  return (
    <html lang="en">
      <body className="bg-surface text-foreground min-h-screen font-sans antialiased">
        <ComingSoonView />
      </body>
    </html>
  );
}
