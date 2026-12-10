import React from "react";
import Contact from "./components/Contact.jsx";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import Questions from "./components/Questions.jsx";
import Services from "./components/Services.jsx";
import TerrainFactors from "./components/TerrainFactors.jsx";

function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Services />
        <TerrainFactors />
        <Questions />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

export default App;
