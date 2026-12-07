alter table f2home_saved_addresses add column deleted_at timestamptz;
alter table f2home_saved_addresses add column details jsonb;
alter table f2home_users add column selected_address_id bigint references f2home_saved_addresses(id);
