import type { Metadata } from "next";

import { ContactChannels } from "@/components/contact-channels";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "Contact | Joshua Beyer",
};

export default function ContactPage() {
  return (
    <SiteShell activePath="/contact" title="Contact" showContactLink={false}>
      <ContactChannels />
    </SiteShell>
  );
}
