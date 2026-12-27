// Dipanggil sekali sehari oleh cron di server (bukan oleh pengguna), jadi ini
// Route Handler biasa (bukan server action) dan dijaga lewat token rahasia,
// bukan sesi login. Lihat README bagian "Pengingat masa aktif toko".
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isMailConfigured, sendMail } from "@/lib/mail";
import { trialReminderEmail } from "@/lib/mail-templates";
import { getSiteSettings } from "@/lib/site-settings";
import { getBaseUrl } from "@/lib/base-url";
import { REMINDER_DAYS_BEFORE, shouldSendTrialReminder } from "@/lib/trial-reminder";
import { daysLeft } from "@/lib/toko-status";

const isAuthorized = (request: NextRequest) => {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;

  return request.headers.get("authorization") === `Bearer ${secret}`;
};

export const GET = async (request: NextRequest) => {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  if (!isMailConfigured()) {
    return NextResponse.json({ checked: 0, sent: 0, skipped: "mail tidak diatur" });
  }

  const now = new Date();
  const until = new Date(now.getTime() + REMINDER_DAYS_BEFORE * 86_400_000);

  // Jendela dipersempit di database (toko aktif yang batas waktunya jatuh
  // beberapa hari ke depan); keputusan akhir (sudah pernah diingatkan atau
  // belum) dicek lewat logika murni supaya mudah diuji.
  const candidates = await prisma.toko.findMany({
    where: {
      isVerified: true,
      activeUntil: { gt: now, lte: until },
    },
    select: {
      id: true,
      namaToko: true,
      isVerified: true,
      activeUntil: true,
      remindedActiveUntil: true,
      user: { select: { email: true, name: true } },
    },
  });

  const { siteName, adminWa } = await getSiteSettings();
  const baseUrl = getBaseUrl();

  let sent = 0;

  for (const toko of candidates) {
    if (!shouldSendTrialReminder(toko, now) || !toko.user.email) continue;

    const mail = trialReminderEmail({
      siteName,
      name: toko.namaToko,
      url: `${baseUrl}/toko/order`,
      daysLeft: daysLeft(toko.activeUntil, now) ?? 0,
      untilDate: toko.activeUntil!.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      adminWa,
    });

    const ok = await sendMail({ to: toko.user.email, ...mail });

    if (ok) {
      sent += 1;
      await prisma.toko.update({
        where: { id: toko.id },
        data: { remindedActiveUntil: toko.activeUntil },
      });
    }
  }

  return NextResponse.json({ checked: candidates.length, sent });
};
