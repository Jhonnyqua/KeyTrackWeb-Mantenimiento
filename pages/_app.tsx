// pages/_app.tsx
import type { AppProps } from "next/app";
import "../styles/globals.css";
import VideoDemoModal from "../components/VideoDemoModal";
import { AppProvider } from "../context/AppContext";

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <AppProvider>
      <Component {...pageProps} />
      <VideoDemoModal />
    </AppProvider>
  );
}

export default MyApp;
