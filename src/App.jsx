import { lazy, Suspense } from "react";
import Demolition from "./components/Demolition.jsx";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import Questions from "./components/Questions.jsx";
import QuoteForm from "./components/QuoteForm.jsx";
import Services from "./components/Services.jsx";
import TerrainFactors from "./components/TerrainFactors.jsx";
import PrivacyPolicy from "./pages/PrivacyPolicy.jsx";

const AdminDashboard = lazy(() => import("./pages/AdminDashboard.jsx"));

function App() {
  if (window.location.pathname === "/admin") {
    return (
      <Suspense fallback={<main className="admin-page">A carregar painel...</main>}>
        <AdminDashboard />
      </Suspense>
    );
  }
  if (window.location.pathname === "/privacidade") return <PrivacyPolicy />;

  return (
    <>
      <a className="skip-link" href="#main-content">
        Saltar para o conteúdo
      </a>
      <Header />
      <main id="main-content" tabIndex="-1">
        <Hero />
        <Services />
        <TerrainFactors />
        <Demolition />
        <Questions />
        <QuoteForm />
      </main>
      <Footer />
    </>
  );
}

export default App;
