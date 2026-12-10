import React from "react";
import "./Questions.css";

const questions = [
  {
    question: "Não sei a metragem do terreno. E agora?",
    answer: "Pode mandar uma estimativa ou uma foto. Não precisa ter a medida exata para começar a conversa.",
  },
  {
    question: "Que fotos ajudam?",
    answer: "Uma foto mais aberta do lote e outra da entrada ajudam a mostrar a vegetação e o acesso.",
  },
  {
    question: "A limpeza é só para quem vai construir?",
    answer: "Não. Você pode querer liberar espaço, organizar o lote ou preparar o local para uma obra.",
  },
  {
    question: "A HP também faz demolições?",
    answer: "Sim. Conte onde fica a construção e o que precisa ser demolido para conversar sobre o serviço.",
  },
];

function Questions() {
  return (
    <section className="questions" id="duvidas">
      <div className="container questions-inner">
        <div className="questions-heading">
          <p className="eyebrow">DÚVIDAS RÁPIDAS</p>
          <h2>Antes de<br />chamar a HP.</h2>
        </div>
        <div className="question-list">
          {questions.map((item) => (
            <details className="question" key={item.question}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Questions;
