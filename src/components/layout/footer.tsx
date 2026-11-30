"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Footer() {
  const pathname = usePathname();
  const isContact = pathname === "/contact" || pathname === "/contact/";
  return (
    <footer className="apx-footer">
      <div className="apx-shell">
        <div className="apx-footer-top">
          <p className="apx-kicker">Apex Innovate FZE LLC</p>
          {!isContact && (
            <Link className="apx-footer-contact" href="/contact">Get in touch <span aria-hidden="true">↗</span></Link>
          )}
          <p className="apx-footer-summary">Artificial intelligence, innovation and creative technology.</p>
        </div>
        <div className="apx-footer-bottom">
          <nav aria-label="Footer navigation">
            <Link href="/#company">About</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </nav>
          <span>© {new Date().getFullYear()} Apex Innovate FZE LLC. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
