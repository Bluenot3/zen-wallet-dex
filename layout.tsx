export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', margin: 0, background:'#0b0d10', color:'#e6e9ef' }}>{children}</body>
    </html>
  );
}
