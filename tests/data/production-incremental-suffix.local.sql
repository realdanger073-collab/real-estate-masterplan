
DO $$BEGIN
 IF has_table_privilege('anon','public.inquiries','TRUNCATE') OR has_table_privilege('authenticated','public.inquiries','TRUNCATE') THEN RAISE EXCEPTION 'TRUNCATE remains'; END IF;
 IF has_column_privilege('authenticated','public.customer_requests','click_id','SELECT') OR has_column_privilege('authenticated','public.customer_requests','submission_kind','UPDATE') OR has_column_privilege('anon','public.customer_requests','source','SELECT') THEN RAISE EXCEPTION 'identifier/classification access'; END IF;
 IF NOT has_column_privilege('authenticated','public.customer_requests','name','SELECT') OR NOT has_column_privilege('authenticated','public.customer_requests','status','UPDATE') OR NOT has_column_privilege('service_role','public.customer_requests','click_id','INSERT') THEN RAISE EXCEPTION 'old access broken'; END IF;
 IF (SELECT count(*) FROM public.customer_requests WHERE source IS NULL AND submission_kind IS NULL AND duplicate_within_24h IS NULL AND event_id=id)<>3 THEN RAISE EXCEPTION 'historical records drift'; END IF;
END$$;
SET LOCAL ROLE service_role;
-- Existing release insert with no attribution remains compatible.
INSERT INTO public.customer_requests(id,category,project,name,phone) VALUES ('20000000-0000-4000-8000-000000000004','interest','doha-hills','TEST legacy','0500000011');
-- New release insert with both attribution versions and same identity.
INSERT INTO public.customer_requests(id,category,project,name,phone,utm_source,utm_medium,utm_campaign,source,source_confidence,medium,campaign,click_id,first_touch,last_touch,landing_url,ua_family) VALUES ('20000000-0000-4000-8000-000000000005','interest','doha-hills','TEST v2','+966500000011','tiktok','paid_social','doha_launch_dec26','tiktok','high','paid_social','doha_launch_dec26','SyntheticClick123','{"source":"tiktok"}','{"source":"tiktok"}','https://awaedreal.sa/doha','tiktok');
INSERT INTO public.customer_requests(id,category,project,name,phone,source,source_confidence,first_touch,last_touch,landing_url,ua_family) VALUES ('20000000-0000-4000-8000-000000000006','interest','doha-hills','TEST Snapchat','0500000015','snapchat','medium','{"source":"snapchat"}','{"source":"snapchat"}','https://awaedreal.sa/doha','snapchat');
INSERT INTO public.customer_requests(id,category,project,name,phone,submission_kind) VALUES ('20000000-0000-4000-8000-000000000007','interest','doha-hills','TEST marked','0500000016','test');
INSERT INTO public.customer_requests(id,category,project,name,phone) VALUES ('20000000-0000-4000-8000-000000000008','interest','doha-hills','TEST consent refused','+966500000016');
DO $$BEGIN
 BEGIN INSERT INTO public.customer_requests(category,project,name,phone,source,source_confidence,first_touch,last_touch) VALUES('interest','doha-hills','TEST invalid','0500000017','tiktok','high','{"click_id":"abc"}','{}'); RAISE EXCEPTION 'raw click in touch allowed'; EXCEPTION WHEN check_violation THEN NULL; END;
END$$;
SET LOCAL ROLE postgres;
DO $$BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.customer_requests WHERE id='20000000-0000-4000-8000-000000000004' AND source IS NULL AND duplicate_within_24h=false) THEN RAISE EXCEPTION 'legacy insert failed'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.customer_requests WHERE id='20000000-0000-4000-8000-000000000005' AND event_id=id AND source='tiktok' AND duplicate_within_24h=true AND click_id='SyntheticClick123') THEN RAISE EXCEPTION 'v2 insert or duplicate failed'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.customer_requests WHERE id='20000000-0000-4000-8000-000000000008' AND source IS NULL AND duplicate_within_24h=false) THEN RAISE EXCEPTION 'test exclusion/refusal failed'; END IF;
END$$;
SET LOCAL ROLE authenticated;
DO $$DECLARE n int; BEGIN
 PERFORM set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000001',true);
 PERFORM set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000001","aal":"aal2"}',true);
 IF (SELECT count(id) FROM public.customer_requests)<>1 OR (SELECT count(id) FROM public.inquiries)<>1 THEN RAISE EXCEPTION 'sales assigned scope'; END IF;
 UPDATE public.customer_requests SET status='contacted' WHERE id='20000000-0000-4000-8000-000000000001'; GET DIAGNOSTICS n=ROW_COUNT; IF n<>1 THEN RAISE EXCEPTION 'sales update failed'; END IF;
 UPDATE public.customer_requests SET status='closed' WHERE id='20000000-0000-4000-8000-000000000002'; GET DIAGNOSTICS n=ROW_COUNT; IF n<>0 THEN RAISE EXCEPTION 'other row exposed'; END IF;
 BEGIN PERFORM public.awaed_classify_interest('20000000-0000-4000-8000-000000000001','internal'); RAISE EXCEPTION 'sales classification allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 PERFORM set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000003',true);
 PERFORM set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000003","aal":"aal2"}',true);
 IF EXISTS(SELECT id FROM public.customer_requests) OR EXISTS(SELECT id FROM public.inquiries) THEN RAISE EXCEPTION 'inactive access'; END IF;
 PERFORM set_config('request.jwt.claim.sub','10000000-0000-4000-8000-000000000009',true);
 PERFORM set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000009","aal":"aal1"}',true);
 IF (SELECT count(id) FROM public.customer_requests)<>8 THEN RAISE EXCEPTION 'admin legacy read'; END IF;
 BEGIN PERFORM public.awaed_classify_interest('20000000-0000-4000-8000-000000000007','internal'); RAISE EXCEPTION 'admin without MFA classified'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 PERFORM set_config('request.jwt.claims','{"sub":"10000000-0000-4000-8000-000000000009","aal":"aal2"}',true);
 IF NOT public.awaed_classify_interest('20000000-0000-4000-8000-000000000007','internal') THEN RAISE EXCEPTION 'MFA classification failed'; END IF;
END$$;
SET LOCAL ROLE postgres;
DO $$BEGIN IF (SELECT count(*) FROM public.customer_requests)<>8 OR (SELECT count(*) FROM public.inquiries)<>1 THEN RAISE EXCEPTION 'rows lost'; END IF; END$$;
ROLLBACK;
SELECT 'PRODUCTION_INCREMENTAL_MIGRATION_QA_OK';
