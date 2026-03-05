import type { Metadata } from "next";
import localFont from "next/font/local";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const inter = Inter({ subsets: ["latin"]});

export const metadata: Metadata = {
    title: "Infinium Treasure Hunt",
    description: "Created by Felicity Tech Team",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                <link rel="icon" href="/iconInf2.svg" type="image/svg+xml" />
                <script
                    dangerouslySetInnerHTML={{
                        __html: `
                            // Set initial theme before paint (client-side only)
                            (function() {
                                if (typeof window !== 'undefined' && typeof document !== 'undefined') {
                                    try {
                                        const savedTheme = localStorage.getItem('theme') || 'dark';
                                        document.documentElement.classList.add(savedTheme);
                                        document.documentElement.setAttribute('data-theme', savedTheme);
                                    } catch (e) {
                                        // Fallback to dark mode if localStorage fails
                                        document.documentElement.classList.add('dark');
                                        document.documentElement.setAttribute('data-theme', 'dark');
                                    }
                                }
                            })();
                        `
                    }}
                />
            </head>
            <body className={`${inter.className}`} suppressHydrationWarning>
                <ThemeProvider>
                    {children}
                </ThemeProvider>
            </body>
        </html>
    );
}
