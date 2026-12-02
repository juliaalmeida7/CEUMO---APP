REVOKE EXECUTE ON FUNCTION public.has_perm(text), public.is_medium(), public.register_profile(text,boolean,boolean), public.approve_medium(uuid,boolean), public.set_assignment(uuid,text,boolean), public.place_cantina_order(uuid,text,jsonb,text) FROM anon;
CREATE INDEX allocated_user ON public.obrigacao_escalados(user_id);
CREATE INDEX order_items_item ON public.cantina_pedido_itens(item_id);