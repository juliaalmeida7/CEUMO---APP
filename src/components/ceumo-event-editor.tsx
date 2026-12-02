import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
export function EventEditor({
  events,
}: {
  events: {
    id: string;
    data: string;
    hora_inicio: string | null;
    tipo: string;
    titulo: string;
    descricao: string;
    com_consulta: boolean;
    cantina_aberta: boolean;
    restrito?: boolean;
  }[];
}) {
  const query = useQueryClient();
  const [id, setId] = useState("");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("19:30");
  const [type, setType] = useState("sessao_caridade");
  const [description, setDescription] = useState("");
  const [consultation, setConsultation] = useState(true);
  const [cantina, setCantina] = useState(true);
  const [message, setMessage] = useState("");
  async function save() {
    if (title.trim().length < 2 || !date) {
      setMessage("Preencha o título e a data.");
      return;
    }
    const { data: user } = await supabase.auth.getUser();
    const values = {
      titulo: title.trim(),
      data: date,
      hora_inicio: time || null,
      tipo: type,
      descricao: description,
      com_consulta: type === "sessao_caridade" && consultation,
      cantina_aberta: ["sessao_caridade", "sessao_desenvolvimento"].includes(type) && cantina,
      restrito: type === "obrigacao",
      criado_por: user.user?.id ?? null,
    };
    const res = id
      ? await supabase.from("eventos").update(values).eq("id", id)
      : await supabase.from("eventos").insert(values);
    setMessage(res.error ? "Não foi possível salvar o encontro." : "Encontro salvo.");
    if (!res.error) {
      void query.invalidateQueries({ queryKey: ["ceumo-public"] });
      void query.invalidateQueries({ queryKey: ["ceumo-private-events"] });
    }
  }
  return (
    <section className="content-panel">
      <h2>Administrar calendário</h2>
      <div className="form-stack">
        <label>
          Encontro
          <select
            className="min-h-11 rounded-md border bg-background px-3"
            value={id}
            onChange={(e) => {
              setId(e.target.value);
              const item = events.find((i) => i.id === e.target.value);
              setTitle(item?.titulo ?? "");
              setDate(item?.data ?? "");
              setTime(item?.hora_inicio?.slice(0, 5) ?? "19:30");
              setType(item?.tipo ?? "sessao_caridade");
              setDescription(item?.descricao ?? "");
              setConsultation(item?.com_consulta ?? true);
              setCantina(item?.cantina_aberta ?? true);
            }}
          >
            <option value="">Novo encontro</option>
            {events.map((i) => (
              <option key={i.id} value={i.id}>
                {i.data} · {i.titulo}
              </option>
            ))}
          </select>
        </label>
        <label>
          Título
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label>
          Data
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>
          Tipo
          <select
            className="min-h-11 rounded-md border bg-background px-3"
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              if (e.target.value === "sessao_caridade") setTime("19:30");
              if (e.target.value === "sessao_desenvolvimento") setTime("16:30");
            }}
          >
            {[
              ["sessao_caridade", "Caridade"],
              ["sessao_desenvolvimento", "Desenvolvimento"],
              ["festa", "Festa"],
              ["homenagem", "Homenagem"],
              ["mutirao", "Mutirão"],
              ["folga", "Folga"],
              ["recesso", "Recesso"],
              ["obrigacao", "Obrigação privada"],
            ].map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Horário
          <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </label>
        <label>
          Descrição
          <Input value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        {type === "sessao_caridade" && (
          <label className="flex-row items-center">
            <input
              type="checkbox"
              checked={consultation}
              onChange={(e) => setConsultation(e.target.checked)}
            />
            Com consulta
          </label>
        )}
        {["sessao_caridade", "sessao_desenvolvimento"].includes(type) && (
          <label className="flex-row items-center">
            <input
              type="checkbox"
              checked={cantina}
              onChange={(e) => setCantina(e.target.checked)}
            />
            Cantina aberta
          </label>
        )}
        <Button onClick={save}>Salvar encontro</Button>
      </div>
      {message && (
        <p role="status" className="prose-copy">
          {message}
        </p>
      )}
    </section>
  );
}
