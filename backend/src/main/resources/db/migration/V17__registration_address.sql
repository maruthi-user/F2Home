ALTER TABLE f2home_users ADD COLUMN registration_pincode VARCHAR(6);
ALTER TABLE f2home_users ADD COLUMN registration_street VARCHAR(255);
ALTER TABLE f2home_users ADD COLUMN registration_landmark VARCHAR(255);
ALTER TABLE f2home_users ADD COLUMN registration_postoffice VARCHAR(120);
ALTER TABLE f2home_users ADD COLUMN registration_district VARCHAR(120);
ALTER TABLE f2home_users ADD COLUMN registration_state VARCHAR(120);

ALTER TABLE f2home_registration_drafts ADD COLUMN registration_pincode VARCHAR(6);
ALTER TABLE f2home_registration_drafts ADD COLUMN registration_street VARCHAR(255);
ALTER TABLE f2home_registration_drafts ADD COLUMN registration_landmark VARCHAR(255);
ALTER TABLE f2home_registration_drafts ADD COLUMN registration_postoffice VARCHAR(120);
ALTER TABLE f2home_registration_drafts ADD COLUMN registration_district VARCHAR(120);
ALTER TABLE f2home_registration_drafts ADD COLUMN registration_state VARCHAR(120);

ALTER TABLE f2home_orders ADD COLUMN entrance_confirmed BOOLEAN NOT NULL DEFAULT FALSE;
