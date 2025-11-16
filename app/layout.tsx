export const metadata = {
  title: "Graphique Param?trable",
  description: "Cr?er et exporter du code Python pour tracer des graphiques",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body style={{
        margin: 0,
        fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial',
        color: '#0f172a',
        background: '#f8fafc'
      }}>
        {children}
      </body>
    </html>
  );
}
