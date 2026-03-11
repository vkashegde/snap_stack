import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Snap Stack - App Store & Play Store',
  description: 'Generate perfectly sized screenshots for Apple App Store and Google Play Store',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
