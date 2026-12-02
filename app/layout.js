import "./globals.css";

export const metadata = {
  title: "Surya Sangam – Solar Street Light Project Dashboard",
  description:
    "Dynamic geospatial monitoring dashboard for Solar High Mast & Street Light Projects in Aurangabad and Prayagraj.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
