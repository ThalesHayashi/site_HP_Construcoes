import "./PrivacyPolicy.css";

function PrivacyPolicy() {
  return (
    <main className="privacy-page">
      <article className="privacy-content">
        <a className="privacy-back-link" href="/">
          ← Voltar ao site
        </a>
        <p className="eyebrow">HP CONSTRUÇÕES / PRIVACIDADE</p>
        <h1>Política de privacidade</h1>
        <p className="privacy-updated">Última atualização: 21 de dezembro de 2026</p>

        <h2>Responsável pelo tratamento</h2>
        <p>
          HP Contruções &amp; Demolições. Para questões relacionadas com os seus dados pessoais, contacte{" "}
          <a href="mailto:sitec6029@gmail.com">sitec6029@gmail.com</a>.
        </p>

        <h2>Dados recolhidos e finalidade</h2>
        <p>
          Quando envia um pedido de orçamento, recolhemos o tipo de cliente, nome, empresa (quando aplicável), telefone,
          e-mail, localidade, serviço pretendido, área aproximada e detalhes fornecidos. Usamos estes dados apenas para
          analisar e responder ao pedido.
        </p>

        <h2>Base legal e destinatários</h2>
        <p>
          O tratamento é necessário para responder a um pedido pré-contratual iniciado por si. Os dados são armazenados
          no Cloud Firestore, serviço de alojamento e base de dados da Google Firebase, na região europeia configurada
          para este projeto. Não são usados para publicidade nem vendidos.
        </p>

        <h2>Conservação</h2>
        <p>
          O prazo de conservação é de 730 dias. No plano atual, os pedidos expirados são removidos quando o painel
          administrativo executa a limpeza; poderão permanecer armazenados até essa visita. Pode solicitar a eliminação
          antes desse prazo através do contacto indicado nesta página.
        </p>

        <h2>Os seus direitos</h2>
        <p>
          Pode solicitar acesso, correção ou apagamento dos dados, bem como opor-se ou pedir a limitação do tratamento,
          contactando o responsável. Também pode apresentar reclamação à autoridade de controlo de proteção de dados
          competente.
        </p>

        <h2>Segurança</h2>
        <p>
          O acesso administrativo aos pedidos exige uma conta verificada e autorizada. As regras da base de dados
          limitam os campos que podem ser enviados e impedem o acesso público aos pedidos guardados.
        </p>
      </article>
    </main>
  );
}

export default PrivacyPolicy;
