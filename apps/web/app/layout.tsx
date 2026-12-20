import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./style.css";
import "./edition.css";
export const metadata = {
  openGraph: {
    title: "ATLAS — The World, Explained.",
    description:
      "Turn a globe, compare decades and create a country portrait from 32 open indicators.",
    images: ["https://dnti07.github.io/atlas-observatory/connected-world.jpg"],
  },
  twitter: { card: "summary_large_image" },
  title: "ATLAS — The World, Explained.",
  description:
    "Explore Connected World, an independent observatory of global infrastructure and human development.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
