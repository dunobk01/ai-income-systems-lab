CREATE TABLE public.email_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject text NOT NULL,
  preview_text text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  button_label text,
  button_url text,
  audience jsonb NOT NULL DEFAULT '{"mode":"all","tiers":[],"emails":[]}'::jsonb,
  status text NOT NULL DEFAULT 'draft',
  reply_token text NOT NULL UNIQUE DEFAULT encode(extensions.gen_random_bytes(24), 'hex'),
  mailerlite_campaign_id text,
  mailerlite_group_id text,
  recipient_count integer NOT NULL DEFAULT 0,
  excluded jsonb NOT NULL DEFAULT '{}'::jsonb,
  last_error text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz,
  CONSTRAINT email_campaigns_status_check CHECK (status IN ('draft','sending','sent','failed'))
);
CREATE INDEX email_campaigns_created_at_idx ON public.email_campaigns (created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.email_campaigns TO authenticated;
GRANT ALL ON public.email_campaigns TO service_role;
ALTER TABLE public.email_campaigns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage email campaigns" ON public.email_campaigns
  FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE TABLE public.email_campaign_recipients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.email_campaigns(id) ON DELETE CASCADE,
  email text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (campaign_id, email)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.email_campaign_recipients TO authenticated;
GRANT ALL ON public.email_campaign_recipients TO service_role;
ALTER TABLE public.email_campaign_recipients ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage campaign recipients" ON public.email_campaign_recipients
  FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));

ALTER TABLE public.contact_messages
  ADD COLUMN campaign_id uuid REFERENCES public.email_campaigns(id) ON DELETE SET NULL;
CREATE INDEX contact_messages_campaign_id_idx ON public.contact_messages (campaign_id);