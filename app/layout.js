import "./globals.css";

export const metadata = {
  title: "Surya Sangam – Prayagraj Solar Street Light Project",
  description:
    "Dynamic geospatial monitoring dashboard for the Prayagraj Solar Street Light Project.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
