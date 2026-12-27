-- Manual InstaPay transfer payments.
--
-- The customer places the order, transfers the exact total to the restaurant's
-- InstaPay address outside the app, then submits the sender name and transfer
-- reference. The transfer is verified and confirmed manually by restaurant
-- staff in /admin/orders. No payment is auto-verified and no refund is issued
-- by the app.
--
-- The legacy mock-payment shortcut (payments table + confirm_mock_payment) is
-- removed so nothing can mark an order as paid without a staff decision.

-- 1. Remove the legacy mock payment path --------------------------------------
drop function if exists public.confirm_mock_payment(uuid, text);
drop table if exists public.payments cascade;

-- Orders created under the old demo flow never moved real money. Normalise
-- them to unpaid so payment status reflects reality after this migration.
update public.orders
set payment_status = 'unpaid'
where payment_status in ('mock_paid', 'failed');

-- 2. Extend orders with manual-payment metadata --------------------------------
alter table public.orders
  add column if not exists payment_method text not null default 'instapay_manual';
alter table public.orders
  add column if not exists payment_review_note text;

alter table public.orders
  drop constraint if exists orders_payment_status_check;
alter table public.orders
  add constraint orders_payment_status_check
  check (
    payment_status in (
      'unpaid', 'payment_review', 'paid', 'rejected', 'refunded'
    )
  );

alter table public.orders
  drop constraint if exists orders_payment_method_check;
alter table public.orders
  add constraint orders_payment_method_check
  check (payment_method in ('instapay_manual'));

alter table public.orders
  drop constraint if exists orders_payment_review_note_check;
alter table public.orders
  add constraint orders_payment_review_note_check
  check (
    payment_review_note is null
    or char_length(payment_review_note) <= 300
  );

-- Order updates (payment status + order status) must go through the audited
-- RPCs below. Direct table updates by authenticated admins would otherwise
-- bypass the payment-confirmation gate.
drop policy if exists orders_update_admin on public.orders;
revoke update on public.orders from authenticated;

-- 3. Customer transfer submissions ---------------------------------------------
create table if not exists public.manual_payment_submissions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  sender_name text not null
    check (char_length(trim(sender_name)) between 2 and 80),
  reference text not null
    check (char_length(trim(reference)) between 4 and 100),
  customer_note text
    check (customer_note is null or char_length(customer_note) <= 300),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  review_note text
    check (review_note is null or char_length(review_note) <= 300),
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists manual_payment_submissions_order_id_created_at_idx
  on public.manual_payment_submissions (order_id, created_at desc);

-- At most one submission can wait for review per order. Rejected or approved
-- submissions remain as an audit trail while a new one can be submitted.
create unique index if not exists manual_payment_submissions_one_pending_idx
  on public.manual_payment_submissions (order_id)
  where status = 'pending';

alter table public.manual_payment_submissions enable row level security;

drop policy if exists manual_payment_submissions_select_own_or_admin
  on public.manual_payment_submissions;
create policy manual_payment_submissions_select_own_or_admin
  on public.manual_payment_submissions for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.orders
      where orders.id = manual_payment_submissions.order_id
        and orders.user_id = auth.uid()
    )
  );

-- Writes only happen through the security-definer RPCs below.
revoke all on public.manual_payment_submissions from anon, authenticated;
grant select on public.manual_payment_submissions to authenticated;
grant all on public.manual_payment_submissions to service_role;

-- 4. Customer submits transfer details -----------------------------------------
create or replace function public.submit_manual_payment(
  p_order_id uuid,
  p_sender_name text,
  p_reference text,
  p_note text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_order public.orders%rowtype;
  v_sender text;
  v_reference text;
  v_note text;
  v_submission_id uuid;
begin
  if v_user_id is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  if p_order_id is null then
    raise exception 'ORDER_NOT_FOUND';
  end if;

  v_sender := trim(coalesce(p_sender_name, ''));
  v_reference := trim(coalesce(p_reference, ''));
  v_note := nullif(trim(coalesce(p_note, '')), '');

  if char_length(v_sender) < 2 or char_length(v_sender) > 80 then
    raise exception 'INVALID_SENDER_NAME';
  end if;

  if char_length(v_reference) < 4 or char_length(v_reference) > 100 then
    raise exception 'INVALID_REFERENCE';
  end if;

  if v_note is not null and char_length(v_note) > 300 then
    raise exception 'INVALID_NOTE';
  end if;

  select *
  into v_order
  from public.orders
  where id = p_order_id
    and user_id = v_user_id
  for update;

  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;

  if v_order.status = 'cancelled' then
    raise exception 'ORDER_CANCELLED';
  end if;

  if v_order.payment_status = 'payment_review' then
    raise exception 'PAYMENT_UNDER_REVIEW';
  end if;

  if v_order.payment_status = 'paid' then
    raise exception 'PAYMENT_ALREADY_CONFIRMED';
  end if;

  if v_order.payment_status = 'refunded' then
    raise exception 'PAYMENT_REFUNDED';
  end if;

  if v_order.payment_status not in ('unpaid', 'rejected') then
    raise exception 'PAYMENT_NOT_ALLOWED';
  end if;

  insert into public.manual_payment_submissions (
    order_id, user_id, sender_name, reference, customer_note
  )
  values (
    v_order.id, v_user_id, v_sender, v_reference, v_note
  )
  returning id into v_submission_id;

  update public.orders
  set
    payment_status = 'payment_review',
    payment_review_note = null
  where id = v_order.id;

  return jsonb_build_object(
    'paymentStatus', 'payment_review',
    'submissionId', v_submission_id
  );
end;
$$;

revoke all on function public.submit_manual_payment(uuid, text, text, text)
  from public;
revoke all on function public.submit_manual_payment(uuid, text, text, text)
  from anon;
grant execute on function public.submit_manual_payment(uuid, text, text, text)
  to authenticated, service_role;

-- 5. Staff review a transfer submission ----------------------------------------
-- Actions:
--   approve -> payment_review -> paid
--   reject  -> payment_review -> rejected (a reason is required for the customer)
--   refund  -> paid -> refunded (the refund itself is done manually in InstaPay)
create or replace function public.admin_review_manual_payment(
  p_order_id uuid,
  p_submission_id uuid,
  p_action text,
  p_note text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_action text := lower(trim(coalesce(p_action, '')));
  v_note text := nullif(trim(coalesce(p_note, '')), '');
  v_order public.orders%rowtype;
  v_submission_id uuid;
begin
  if not public.is_admin() then
    raise exception 'ADMIN_REQUIRED';
  end if;

  if v_note is not null and char_length(v_note) > 300 then
    raise exception 'INVALID_NOTE';
  end if;

  select *
  into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;

  if v_action = 'approve' then
    if v_order.payment_status <> 'payment_review' then
      raise exception 'PAYMENT_NOT_UNDER_REVIEW';
    end if;

    update public.manual_payment_submissions
    set
      status = 'approved',
      review_note = v_note,
      reviewed_by = auth.uid(),
      reviewed_at = now()
    where id = p_submission_id
      and order_id = v_order.id
      and status = 'pending'
    returning id into v_submission_id;

    if v_submission_id is null then
      raise exception 'SUBMISSION_NOT_FOUND';
    end if;

    update public.orders
    set
      payment_status = 'paid',
      payment_review_note = v_note
    where id = v_order.id;

    return jsonb_build_object(
      'paymentStatus', 'paid',
      'submissionId', v_submission_id
    );
  elsif v_action = 'reject' then
    if v_order.payment_status <> 'payment_review' then
      raise exception 'PAYMENT_NOT_UNDER_REVIEW';
    end if;

    if v_note is null or char_length(v_note) < 3 then
      raise exception 'REVIEW_NOTE_REQUIRED';
    end if;

    update public.manual_payment_submissions
    set
      status = 'rejected',
      review_note = v_note,
      reviewed_by = auth.uid(),
      reviewed_at = now()
    where id = p_submission_id
      and order_id = v_order.id
      and status = 'pending'
    returning id into v_submission_id;

    if v_submission_id is null then
      raise exception 'SUBMISSION_NOT_FOUND';
    end if;

    update public.orders
    set
      payment_status = 'rejected',
      payment_review_note = v_note
    where id = v_order.id;

    return jsonb_build_object(
      'paymentStatus', 'rejected',
      'submissionId', v_submission_id
    );
  elsif v_action = 'refund' then
    if v_order.payment_status <> 'paid' then
      raise exception 'PAYMENT_NOT_CONFIRMED';
    end if;

    update public.orders
    set
      payment_status = 'refunded',
      payment_review_note = v_note
    where id = v_order.id;

    return jsonb_build_object(
      'paymentStatus', 'refunded',
      'submissionId', null
    );
  else
    raise exception 'INVALID_PAYMENT_ACTION';
  end if;
end;
$$;

revoke all on function public.admin_review_manual_payment(
  uuid, uuid, text, text
) from public;
revoke all on function public.admin_review_manual_payment(
  uuid, uuid, text, text
) from anon;
grant execute on function public.admin_review_manual_payment(
  uuid, uuid, text, text
) to authenticated, service_role;

-- 6. Staff order status changes are gated on confirmed payment -----------------
-- An order cannot move into preparation/delivery/completion until staff have
-- confirmed the manual transfer. "pending" and "cancelled" remain available.
create or replace function public.admin_update_order_status(
  p_order_id uuid,
  p_status text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
begin
  if not public.is_admin() then
    raise exception 'ADMIN_REQUIRED';
  end if;

  if p_status is null or p_status not in (
    'pending', 'confirmed', 'preparing', 'ready',
    'out_for_delivery', 'completed', 'cancelled'
  ) then
    raise exception 'INVALID_ORDER_STATUS';
  end if;

  select *
  into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;

  if p_status <> 'cancelled' and v_order.payment_status = 'refunded' then
    raise exception 'PAYMENT_REFUNDED';
  end if;

  if p_status not in ('pending', 'cancelled')
    and v_order.payment_status <> 'paid'
  then
    raise exception 'PAYMENT_NOT_CONFIRMED';
  end if;

  update public.orders
  set status = p_status
  where id = v_order.id;

  return jsonb_build_object(
    'orderId', v_order.id,
    'status', p_status,
    'paymentStatus', v_order.payment_status
  );
end;
$$;

revoke all on function public.admin_update_order_status(uuid, text)
  from public;
revoke all on function public.admin_update_order_status(uuid, text)
  from anon;
grant execute on function public.admin_update_order_status(uuid, text)
  to authenticated, service_role;

-- Orders are still created directly by the signed-in customer through
-- place_order(), which re-prices every line from the live menu.
grant execute on function public.place_order(
  jsonb, text, text, text, text, text
) to authenticated, service_role;
