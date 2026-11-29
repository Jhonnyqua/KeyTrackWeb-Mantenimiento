// pages/_app.jsx
import "../styles/globals.css";
import VideoDemoModal from "../components/VideoDemoModal";
import { AppProvider } from "../context/AppContext";

function MyApp({ Component, pageProps }) {
  return (
    <AppProvider>
      <Component {...pageProps} />
      <VideoDemoModal />
    </AppProvider>
  );
}

export default MyApp;
