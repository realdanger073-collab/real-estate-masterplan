-- RELEASE HANDOFF ONLY. Never execute on a hosted database without separate user approval.
-- Do not use preview data. Update exactly the approved 14 published Doha inventory rows.
BEGIN;
SET LOCAL lock_timeout='3s';
SET LOCAL statement_timeout='15s';
LOCK TABLE public.plots IN SHARE ROW EXCLUSIVE MODE;
DO $qa$
DECLARE before_rows bigint; after_rows bigint; changed integer; before_nonprice text; after_nonprice text;
BEGIN
 SELECT count(*),md5(coalesce(string_agg((to_jsonb(p)-'price'-'updated_at')::text,E'\n' ORDER BY id),'')) INTO before_rows,before_nonprice
 FROM public.plots p WHERE project_key='doha-hills' AND is_published AND NOT is_demo;
 IF before_rows<>71 THEN RAISE EXCEPTION 'Unexpected Doha inventory'; END IF;
 IF (SELECT count(DISTINCT plot_number) FROM public.plots WHERE project_key='doha-hills' AND is_published AND NOT is_demo)<>71 THEN RAISE EXCEPTION 'Duplicate plot numbers'; END IF;
 IF (SELECT count(*) FROM public.plots WHERE project_key='doha-hills' AND is_published AND NOT is_demo AND plot_number IN ('26','27','28','29','30','31','32','33','34','35','36','37','55','56') AND area_m2>0 AND price=round(area_m2*3500,2) AND status='reserved')<>14 THEN
  RAISE EXCEPTION 'Prices or reservation statuses changed; stop and re-review';
 END IF;
 UPDATE public.plots SET price=round(area_m2*(CASE WHEN plot_number IN ('55','56') THEN 4500 ELSE 4000 END),2)
 WHERE project_key='doha-hills' AND is_published AND NOT is_demo AND plot_number IN ('26','27','28','29','30','31','32','33','34','35','36','37','55','56');
 GET DIAGNOSTICS changed=ROW_COUNT;
 IF changed<>14 THEN RAISE EXCEPTION 'Unexpected update count'; END IF;
 SELECT count(*),md5(coalesce(string_agg((to_jsonb(p)-'price'-'updated_at')::text,E'\n' ORDER BY id),'')) INTO after_rows,after_nonprice
 FROM public.plots p WHERE project_key='doha-hills' AND is_published AND NOT is_demo;
 IF before_rows<>after_rows OR before_nonprice<>after_nonprice THEN RAISE EXCEPTION 'Non-price inventory drift'; END IF;
 IF EXISTS (SELECT 1 FROM public.plots WHERE project_key='doha-hills' AND is_published AND NOT is_demo AND (price IS NULL OR area_m2 IS NULL OR area_m2<=0 OR abs(price-area_m2*(CASE WHEN plot_number::int BETWEEN 26 AND 37 THEN 4000 WHEN plot_number::int IN (55,56) THEN 4500 WHEN plot_number::int BETWEEN 18 AND 25 OR plot_number::int BETWEEN 69 AND 71 THEN 2800 WHEN plot_number::int BETWEEN 10 AND 17 THEN 3000 WHEN plot_number::int BETWEEN 38 AND 46 THEN 3200 ELSE 3500 END))>0.011)) THEN RAISE EXCEPTION 'Final inventory mismatch'; END IF;
END
$qa$;
-- This is deliberately a rehearsal by default. Change ROLLBACK to COMMIT only after explicit approval,
-- immediately recheck source inventory, and record the exact reviewed SQL hash.
ROLLBACK;
