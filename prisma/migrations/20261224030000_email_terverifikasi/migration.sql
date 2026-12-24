-- Akun yang sudah ada sebelum fitur verifikasi email dianggap terverifikasi,
-- supaya pengguna lama (termasuk admin) tidak tiba-tiba diminta verifikasi.
UPDATE "User" SET "emailVerified" = now() WHERE "emailVerified" IS NULL;
