// Sem Zod de propósito: a landing importa isto no bundle inicial.
// firestore.rules repete os códigos, os estados e a versão da política: mude os dois juntos.
export const serviceOptions = [
  { value: "limpeza-terreno", label: "Limpeza de terreno" },
  { value: "remocao-pedras", label: "Remoção de pedras" },
  { value: "nivelamento", label: "Nivelamento do terreno" },
  { value: "preparacao-construcao", label: "Preparação do terreno para construção" },
  { value: "demolicao", label: "Demolição" },
  { value: "outro", label: "Outro serviço" },
];

export const serviceLabels: Record<string, string> = Object.fromEntries(
  serviceOptions.map(({ value, label }) => [value, label]),
);

export const statusLabels = {
  new: "Novo",
  contacted: "Contactado",
  closed: "Concluído",
};

export const privacyNoticeVersion = "2026-12-21";
