import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import '@/styles/globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'LLMmap Detective - LLM Fingerprinting Service',
  description: 'Identify the underlying Large Language Model powering any AI application using behavioral fingerprinting. Based on USENIX Security 2025 research.',
  keywords: ['LLM', 'fingerprinting', 'AI', 'machine learning', 'security', 'detection'],
  authors: [{ name: 'LLMmap Research Team' }],
  openGraph: {
    title: 'LLMmap Detective',
    description: 'Identify LLMs with 95%+ accuracy using only 8 queries',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased min-h-screen bg-slate-950`}>
        <div className="fixed inset-0 cyber-grid opacity-30 pointer-events-none" />
        <div className="relative z-10">
          {children}
        </div>
      </body>
    </html>
  );
}
