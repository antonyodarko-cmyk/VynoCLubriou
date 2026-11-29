// Faz a página aparecer suavemente a cada navegação (home → produtos → produto…)
export default function Template({ children }) {
  return <div className="page-in">{children}</div>;
}
