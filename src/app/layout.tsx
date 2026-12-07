import type { Metadata, Viewport } from "next";
import "@/front/styles/globals.scss";

export const metadata: Metadata = {
  title: "Shelf-price",
  description: "Consulta de precios y registro de ventas para kiosco",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR">
      <body>{children}</body>
    </html>
  );
}
