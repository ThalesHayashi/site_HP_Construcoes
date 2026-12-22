import { lazy, Suspense } from "react";
import AdminErrorBoundary from "./components/AdminErrorBoundary";
import Demolition from "./components/Demolition";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Questions from "./components/Questions";
import QuoteForm from "./components/QuoteForm";
import Services from "./components/Services";
import TerrainFactors from "./components/TerrainFactors";
import PrivacyPolicy from "./pages/PrivacyPolicy";

const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));

function App() {
  if (window.location.pathname === "/admin") {
    return (
      <AdminErrorBoundary>
        <Suspense fallback={<main className="admin-page">A carregar painel...</main>}>
          <AdminDashboard />
        </Suspense>
      </AdminErrorBoundary>
    );
  }
  if (window.location.pathname === "/privacidade") return <PrivacyPolicy />;

  return (
    <>
      <a className="skip-link" href="#main-content">
        Saltar para o conteúdo
      </a>
      <Header />
      <main id="main-content" tabIndex={-1}>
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
