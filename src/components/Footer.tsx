import "./Footer.css";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <a href="#inicio" aria-label="HP Construções, voltar ao início">
          <img src="/hp-logo.webp" alt="HP Construções" width={256} height={256} />
        </a>
        <span>Construções · Demolições · Limpeza de terrenos</span>
        <div className="footer-links">
          <a className="back-top" href="/privacidade">
            Privacidade
          </a>
          <a className="back-top" href="/admin">
            Painel
          </a>
          <a className="back-top" href="#inicio">
            Voltar ao início ↑
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
