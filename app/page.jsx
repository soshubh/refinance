import Script from "next/script";
import MarketingPage from "../components/marketing-page";
import LoginModal from "../components/login-modal";
export default function Home() {
  return (
    <>
      <MarketingPage />
      <LoginModal />
      <Script src="/landing.js" strategy="afterInteractive" />
      <Script src="/hero-map.js" strategy="afterInteractive" />
    </>
  );
}
