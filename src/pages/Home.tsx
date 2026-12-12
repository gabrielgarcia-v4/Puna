import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Faixa from "@/components/Faixa";
import Sequencia from "@/components/Sequencia";
import Manifesto from "@/components/Manifesto";
import Curso from "@/components/Curso";
import Clientes from "@/components/Clientes";
import Footer from "@/components/Footer";
import Grao from "@/components/Grao";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Faixa />
        <Sequencia />
        <Manifesto />
        <Curso />
        <Clientes />
      </main>
      <Footer />
      <Grao />
    </>
  );
}
