-- Additive expansion: preserve old inventory rows, holds and RPC/security contracts.
BEGIN;
SET LOCAL lock_timeout = '8s';
SET LOCAL statement_timeout = '60s';
ALTER TABLE public.crocante_inventory DROP CONSTRAINT crocante_inventory_item_key_check;
ALTER TABLE public.crocante_inventory ADD CONSTRAINT crocante_inventory_item_key_check CHECK (item_key IN ('trufada_ninho_p','trufada_ninho_m','trufada_ninho_g','trufada_pacoca_p','trufada_pacoca_m','trufada_pacoca_g','trufada_coco_queimado_p','trufada_coco_queimado_m','trufada_coco_queimado_g','crocante_copo_ninho','crocante_copo_chocolate','trufada_oreo_p','trufada_oreo_m','trufada_oreo_g'));
INSERT INTO public.crocante_inventory(item_key,total_stock,is_enabled) VALUES ('trufada_oreo_p',0,false),('trufada_oreo_m',0,false),('trufada_oreo_g',0,false) ON CONFLICT(item_key) DO NOTHING;
INSERT INTO public.menu_availability(id,item_key,name,item_type,category_key,status) VALUES
(nextval('public.menu_availability_id_seq'),'trufada_oreo_p','Trufadas — Oreo · Pacote P','product','category_pipocas','sold_out'::public.item_status),
(nextval('public.menu_availability_id_seq'),'trufada_oreo_m','Trufadas — Oreo · Pacote M','product','category_pipocas','sold_out'::public.item_status),
(nextval('public.menu_availability_id_seq'),'trufada_oreo_g','Trufadas — Oreo · Pacote G','product','category_pipocas','sold_out'::public.item_status) ON CONFLICT(item_key) DO NOTHING;
DO $$ BEGIN IF (SELECT count(*) FROM public.crocante_inventory WHERE item_key IN ('trufada_oreo_p','trufada_oreo_m','trufada_oreo_g')) <> 3 OR (SELECT count(*) FROM public.menu_availability WHERE item_key IN ('trufada_oreo_p','trufada_oreo_m','trufada_oreo_g')) <> 3 THEN RAISE EXCEPTION 'oreo_pmg_incomplete'; END IF; END $$;
COMMIT;
