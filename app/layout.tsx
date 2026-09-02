import type { Metadata } from "next";
import localFont from "next/font/local";

import "./globals.css";

const jetbrainsMono = localFont({
  variable: "--font-jetbrains-mono",
  src: [
    {
      path: "./fonts/JetsBrainMono/JetBrainsMono-Thin.woff2",
      weight: "100",
      style: "normal",
    },
    {
      path: "./fonts/JetsBrainMono/JetBrainsMono-ThinItalic.woff2",
      weight: "100",
      style: "italic",
    },
    {
      path: "./fonts/JetsBrainMono/JetBrainsMono-ExtraLight.woff2",
      weight: "200",
      style: "normal",
    },
    {
      path: "./fonts/JetsBrainMono/JetBrainsMono-ExtraLightItalic.woff2",
      weight: "200",
      style: "italic",
    },
    {
      path: "./fonts/JetsBrainMono/JetBrainsMono-Light.woff2",
      weight: "300",
      style: "normal",
    },
    {
      path: "./fonts/JetsBrainMono/JetBrainsMono-LightItalic.woff2",
      weight: "300",
      style: "italic",
    },
    {
      path: "./fonts/JetsBrainMono/JetBrainsMono-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/JetsBrainMono/JetBrainsMono-Italic.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "./fonts/JetsBrainMono/JetBrainsMono-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/JetsBrainMono/JetBrainsMono-MediumItalic.woff2",
      weight: "500",
      style: "italic",
    },
    {
      path: "./fonts/JetsBrainMono/JetBrainsMono-SemiBold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/JetsBrainMono/JetBrainsMono-SemiBoldItalic.woff2",
      weight: "600",
      style: "italic",
    },
    {
      path: "./fonts/JetsBrainMono/JetBrainsMono-Bold.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "./fonts/JetsBrainMono/JetBrainsMono-BoldItalic.woff2",
      weight: "700",
      style: "italic",
    },
    {
      path: "./fonts/JetsBrainMono/JetBrainsMono-ExtraBold.woff2",
      weight: "800",
      style: "normal",
    },
    {
      path: "./fonts/JetsBrainMono/JetBrainsMono-ExtraBoldItalic.woff2",
      weight: "800",
      style: "italic",
    },
  ],
});

export const metadata: Metadata = {
  title: "GUTHIX // Dashboard",
  description: "",
  icons: {
    icon: [
      { url: "/favicons/favicon.ico" }, // Default shortcut icon
      { url: "/favicons/favicon-96x96.png", sizes: "96x96", type: "image/png" },
    ],
    apple: [
      {
        url: "/favicons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${jetbrainsMono.variable} antialiased relative`}
    >
      <body className="text-primary min-h-full">{children}</body>
    </html>
  );
}
