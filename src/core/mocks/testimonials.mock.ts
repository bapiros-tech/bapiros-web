// Placeholder testimonials until real ones come from the API.
export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  role: string;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "ana-souza",
    quote:
      "Serviço incrível! Imprimi meu TCC e chegou perfeito, antes do prazo. Recomendo demais!",
    name: "Ana Souza",
    role: "Estudante - UFG",
  },
  {
    id: "lucas-ferreira",
    quote:
      "Mandei as apostilas da turma inteira à noite e retirei no campus na manhã seguinte. Prático demais.",
    name: "Lucas Ferreira",
    role: "Representante de turma - PUC Goiás",
  },
  {
    id: "mariana-alves",
    quote:
      "Uso para imprimir as provas dos meus alunos. Qualidade impecável e nunca atrasou uma entrega.",
    name: "Mariana Alves",
    role: "Professora - Ensino Médio",
  },
  {
    id: "rafael-costa",
    quote:
      "Configurei frente e verso, encadernação e tudo pelo celular. Chegou em casa do jeitinho que pedi.",
    name: "Rafael Costa",
    role: "Estudante - IFG",
  },
  {
    id: "juliana-martins",
    quote:
      "Atendimento atencioso de verdade. Tive uma dúvida no arquivo e me ajudaram rapidinho no WhatsApp.",
    name: "Juliana Martins",
    role: "Mestranda - UFG",
  },
  {
    id: "pedro-henrique",
    quote:
      "Preço justo e impressão nítida até nos gráficos coloridos. Virou minha gráfica oficial.",
    name: "Pedro Henrique",
    role: "Estudante - UniEVANGÉLICA",
  },
];
