import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
export function MenuEditor({
  items,
}: {
  items: { id: string; nome: string; preco: number; exemplo: boolean }[];
}) {
  const query = useQueryClient();
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [message, setMessage] = useState("");
  async function save() {
    if (name.trim().length < 2 || !Number.isFinite(Number(price)) || Number(price) <= 0) {
      setMessage("Confira o nome e o preço.");
      return;
    }
    const values = { nome: name.trim(), preco: Number(price), exemplo: false, ativo: true };
    const res = id
      ? await supabase.from("cantina_itens").update(values).eq("id", id)
      : await supabase.from("cantina_itens").insert(values);
    setMessage(res.error ? "Não foi possível salvar." : "Item atualizado com valor real.");
    if (!res.error) {
      setId("");
      setName("");
      setPrice("");
      void query.invalidateQueries({ queryKey: ["ceumo-public"] });
    }
  }
  return (
    <section className="content-panel">
      <h2>Editar cardápio</h2>
      <div className="form-stack">
        <label>
          Item
          <select
            className="min-h-11 rounded-md border px-3 bg-background"
            value={id}
            onChange={(e) => {
              const value = e.target.value;
              setId(value);
              const item = items.find((i) => i.id === value);
              setName(item?.nome ?? "");
              setPrice(item ? String(item.preco) : "");
            }}
          >
            <option value="">Novo item</option>
            {items.map((i) => (
              <option value={i.id} key={i.id}>
                {i.nome}
              </option>
            ))}
          </select>
        </label>
        <label>
          Nome
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          Preço real (R$)
          <Input
            type="number"
            min="0.01"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </label>
        <Button onClick={save}>Salvar item</Button>
      </div>
      {message && (
        <p className="prose-copy" role="status">
          {message}
        </p>
      )}
    </section>
  );
}
