import type { Metadata } from "next";

import "@fontsource/inter/index.css";
import "@fontsource/inter/600.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://portfolio-ashen-one-60.vercel.app"),
  title: {
    default: "Joshua Beyer | Software Engineer",
    template: "%s",
  },
  description:
    "Portfolio website for Joshua Beyer, a software engineer building thoughtful products across finance, AI, and product systems.",
  openGraph: {
    title: "Joshua Beyer | Portfolio",
    description:
      "Thoughtful digital products spanning finance, AI tooling, maps, and frontend craft.",
    siteName: "Joshua Beyer Portfolio",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Joshua Beyer | Portfolio",
    description:
      "Thoughtful digital products spanning finance, AI tooling, maps, and frontend craft.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      /* Next turns smooth scrolling off while it changes pages. */
      data-scroll-behavior="smooth" lang="en" suppressHydrationWarning>
      <head>
        {/* Before the first paint: the theme, and whether the intro on /work is about to play. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{var t=localStorage.getItem("portfolio-theme");document.documentElement.dataset.theme=t||(matchMedia("(max-width: 720px) and (prefers-color-scheme: dark)").matches?"dark":"light");if(location.pathname==="/work"&&!sessionStorage.getItem("portfolio-intro-played")&&!matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse), (max-width: 720px)").matches)document.documentElement.dataset.intro="on"}catch{}',
          }}
        />
      </head>
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
