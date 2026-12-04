import Script from "next/script";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="apx-secondary-site">
      <a className="apx-skip-link" href="#main">Skip to main content</a>
      <Header />
      {children}
      <Footer />
      <Script src="/apex-smooth.js" strategy="afterInteractive" />
      <Script src="/apex-desk.js" strategy="afterInteractive" />
    </div>
  );
}
