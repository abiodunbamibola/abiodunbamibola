import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Emergency Habeas Filing | Secure Jurisdiction Now',
  description:
    'File an emergency habeas corpus petition in minutes. Protect your loved one from transfer to Texas or Louisiana — lock in jurisdiction before ICE moves them.',
  keywords: 'habeas corpus, ICE detention, immigration, emergency filing, jurisdiction',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 min-h-screen">
        {children}
      </body>
    </html>
  );
}
