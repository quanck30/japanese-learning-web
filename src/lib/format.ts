export const fmtDate = (d?: string) => {
  if (!d) return "";
  const [, m, day] = d.slice(0, 10).split("-");
  return `${Number(day)}/${Number(m)}`;
};

export const countQuestions = (ex: { sections: { questions: unknown[] }[] }) => ex.sections.reduce((n, s) => n + s.questions.length, 0);
