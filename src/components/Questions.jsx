import React from "react";
import "./Questions.css";

const questions = [
  {
    question: "Não sei a área do terreno. Posso solicitar mesmo assim?",
    answer: "Pode. Indique uma estimativa aproximada ou descreva o tamanho do local; a medida exacta pode ser confirmada posteriormente.",
  },
  {
    question: "Que fotos ajudam?",
    answer: "Uma fotografia geral do terreno e outra da entrada ajudam a mostrar a vegetação e as condições de acesso.",
  },
  {
    question: "A limpeza destina-se apenas a quem pretende construir?",
    answer: "Não. Pode ser para libertar espaço, reorganizar o terreno ou preparar o local para uma obra.",
  },
  {
    question: "A HP também faz demolições?",
    answer: "Sim. Indique onde se encontra a construção e o que precisa ser demolido para falarmos sobre o serviço.",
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
