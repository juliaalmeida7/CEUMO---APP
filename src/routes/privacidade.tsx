import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { CeumoShell } from "@/components/ceumo-shell";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/ceumo-query";
export const Route = createFileRoute("/privacidade")({
  head: () =>
    pageHead(
      "Aviso de privacidade",
      "Como o CEUMO cuida dos seus dados pessoais, de acordo com a LGPD.",
    ),
  component: Privacy,
});
const sections = [
  {
    title: "Quais dados guardamos",
    body: "Seu nome e seu telefone, usados para entrar no app. Para médiuns da casa, também guardamos a situação na casa (aprovação e primeira gira), o contato de emergência e as observações que você mesmo escrever na sua ficha, as mensalidades e os pedidos feitos na cantina.",
  },
  {
    title: "Para que usamos",
    body: "Somente para o seu atendimento e para a organização da casa: calendário, cantina, mensalidades e acompanhamento dos médiuns. Não vendemos nem compartilhamos seus dados, e não registramos informações religiosas além das necessárias para a organização das giras.",
  },
  {
    title: "Quem pode ver",
    body: "Você vê os seus próprios dados. Cada setor da casa só enxerga o que precisa para o seu cuidado — por exemplo, a cantina vê os pedidos e a responsável pelas mensalidades vê as mensalidades. Essas permissões são dadas pelas responsáveis da casa e ficam registradas.",
  },
  {
    title: "Seus direitos",
    body: "Você pode pedir para ver, corrigir ou excluir seus dados, e pode retirar o seu consentimento a qualquer momento. Basta falar com a equipe da casa pelo WhatsApp de atendimento.",
  },
];
function Privacy() {
  return (
    <CeumoShell title="Privacidade">
      <div className="notice -mt-2">
        <ShieldCheck size={20} />
        <div>
          <strong>Seus dados, com cuidado</strong>
          <p>
            Este aviso segue a Lei Geral de Proteção de Dados (Lei nº 13.709/2018). Você pode ver o
            calendário e as informações da casa sem criar conta.
          </p>
        </div>
      </div>
      {sections.map((s) => (
        <section key={s.title} className="content-panel">
          <h2>{s.title}</h2>
          <p className="prose-copy">{s.body}</p>
        </section>
      ))}
      <Button asChild variant="outline" className="w-full mt-6">
        <Link to="/consultas">Falar com a casa</Link>
      </Button>
    </CeumoShell>
  );
}
