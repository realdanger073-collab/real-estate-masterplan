"use client";
import { useRef, useState } from "react";

import { dohaOpening, isOpeningTime } from "@/lib/opening-settings";
import qrcode from "qrcode-generator";
export function InvitationEditor({ initialTime, initialLocation }: { initialTime: string; initialLocation: string }) {
  const [greeting, setGreeting] = useState(
    "يسر شركة عوايد العقارية دعوتكم لحضور حفل افتتاح مشروع الدوحة هيلز.",
  );
  const [guest, setGuest] = useState("");
  const [kind, setKind] = useState("private");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [time, setTime] = useState(initialTime);
  const [location, setLocation] = useState(initialLocation);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const sheet = useRef<HTMLDivElement>(null);
  const invalidate = () => {
    setFile(null);
    setStatus("");
  };
  const validMeetingTime = time === "" || isOpeningTime(time);
  const timeError = "اختر وقتًا من 5 مساءً إلى ما قبل 9 مساءً بتوقيت السعودية.";
  let qr = "";
  try {
    const url = new URL(location);
    if (url.protocol === "https:" && !url.username && !url.password) {
      const q = qrcode(0, "M");
      q.addData(url.href);
      q.make();
      qr = q.createDataURL(4, 8);
    }
  } catch {}
  async function generate() {
    if (!sheet.current || (kind === "private" && !guest.trim())) return;
    if (!validMeetingTime) {
      setStatus(timeError);
      return;
    }
    if (location.trim() && !qr) {
      setStatus("أدخل رابط موقع صالحًا يبدأ بـ HTTPS.");
      return;
    }
    setBusy(true);
    setStatus("");
    try {
      await document.fonts.ready;
      const [{ default: render }, { jsPDF }] = await Promise.all([
        import("html2canvas-pro"),
        import("jspdf"),
      ]);
      const canvas = await render(sheet.current, {
        scale: 2,
        windowWidth: 1000,
        backgroundColor: "#042A46",
        onclone: (doc) => {
          const el = doc.getElementById("invitation-sheet");
          if (el) {
            el.style.width = "740px";
            el.style.maxWidth = "none";
          }
        },
      });
      const pdf = new jsPDF({ format: "a4" });
      const r = Math.min(192 / canvas.width, 279 / canvas.height);
      pdf.addImage(
        canvas.toDataURL("image/png"),
        "PNG",
        (210 - canvas.width * r) / 2,
        9,
        canvas.width * r,
        canvas.height * r,
      );
      setFile(
        new File(
          [pdf.output("blob")],
          kind === "private"
            ? "دعوة خاصة - " +
              guest.trim().replace(/[<>:"/\\|?*]/g, "_") +
              ".pdf"
            : "دعوة عامة - الدوحة هيلز.pdf",
          { type: "application/pdf" },
        ),
      );
    } catch {
      setStatus("تعذر تجهيز الدعوة. حاول مرة أخرى.");
    } finally {
      setBusy(false);
    }
  }
  function download() {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  const digits = phone.replace(/\D/g, "");
  const number = /^05\d{8}$/.test(digits) ? "966" + digits.slice(1) : digits;
  const message = [
    greeting.trim(), dohaOpening.dateLabel, dohaOpening.hoursLabel,
    isOpeningTime(time) ? `وقت اللقاء المقترح: ${time} بتوقيت السعودية` : "",
  ].filter(Boolean).join("\n");
  async function share(channel: "email" | "whatsapp") {
    if (!file) return;
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "دعوة عوايد العقارية",
          text: message,
        });
      } else {
        download();
        if (channel === "email")
          window.location.href =
            "mailto:" +
            encodeURIComponent(email) +
            "?subject=" +
            encodeURIComponent("دعوة عوايد العقارية") +
            "&body=" +
            encodeURIComponent(message);
        else if (/^[1-9]\d{7,14}$/.test(number))
          window.open(
            "https://wa.me/" + number + "?text=" + encodeURIComponent(message),
            "_blank",
            "noopener,noreferrer",
          );
        setStatus("أرفق ملف الدعوة الذي نزّلته من جهازك.");
      }
    } catch (e) {
      if (!(e instanceof Error && e.name === "AbortError"))
        setStatus("تعذرت مشاركة الدعوة. نزّل الملف ثم أرفقه في تطبيق المراسلة.");
    }
  }
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <form
          className="space-y-3 rounded-xl border p-4"
          onSubmit={(e) => {
            e.preventDefault();
            void generate();
          }}
        >
          <fieldset disabled={busy} className="space-y-3">
            <label className="block">
              اسم الضيف
              <input
                required={kind === "private"}
                maxLength={120}
                className="block w-full rounded border p-2"
                value={guest}
                onChange={(e) => {
                  setGuest(e.target.value);
                  invalidate();
                }}
              />
            </label>
            <label className="block">
              نوع الدعوة
              <select
                className="block w-full rounded border p-2"
                value={kind}
                onChange={(e) => {
                  setKind(e.target.value);
                  invalidate();
                }}
              >
                <option value="private">خاصة</option>
                <option value="public">عامة</option>
              </select>
            </label>
            <label className="block">
              الجوال
              <input
                type="tel"
                dir="ltr"
                className="block w-full rounded border p-2"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  invalidate();
                }}
              />
            </label>
            <label className="block">
              البريد الإلكتروني
              <input
                type="email"
                dir="ltr"
                className="block w-full rounded border p-2"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  invalidate();
                }}
              />
            </label>
            <label className="block">
              وقت اللقاء المقترح (اختياري)
              <input
                type="time"
                min={dohaOpening.opensAt}
                max="20:59"
                aria-invalid={!validMeetingTime}
                aria-describedby="opening-meeting-hours"
                className="block w-full rounded border p-2"
                value={time}
                onChange={(e) => {
                  setTime(e.target.value);
                  invalidate();
                }}
              />
            </label>
            <p id="opening-meeting-hours" className={validMeetingTime ? "text-sm" : "text-sm font-semibold text-red-800"}>{timeError}</p>
            <label className="block">
              رابط موقع الافتتاح (اختياري)
              <input
                type="url"
                dir="ltr"
                className="block w-full rounded border p-2"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  invalidate();
                }}
              />
            </label>
            <label className="block">
              نص الترحيب
              <textarea
                required
                maxLength={350}
                rows={3}
                className="block w-full rounded border p-2"
                value={greeting}
                onChange={(e) => {
                  setGreeting(e.target.value);
                  invalidate();
                }}
              />
            </label>
            <button className="rounded bg-[#042A46] p-3 text-white">
              {busy ? "جارٍ تجهيز الدعوة…" : "إصدار الدعوة PDF"}
            </button>
          </fieldset>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!file}
              onClick={download}
              className="rounded border p-2 disabled:opacity-50"
            >
              تنزيل PDF
            </button>
            <button
              type="button"
              disabled={!file}
              onClick={() => void share("whatsapp")}
              className="rounded bg-[#16734A] p-2 text-white disabled:opacity-50"
            >
              واتساب
            </button>
            <button
              type="button"
              disabled={!file}
              onClick={() => void share("email")}
              className="rounded border p-2 disabled:opacity-50"
            >
              البريد الإلكتروني
            </button>
          </div>
          <p role="status">{status}</p>
          <p className="text-sm">
            اختر التطبيق والمستلم من نافذة المشاركة. لا تحفظ بيانات الضيوف في
            هذه النسخة.
          </p>
        </form>
        <div
          ref={sheet}
          id="invitation-sheet"
          className="overflow-hidden rounded-xl bg-[#042A46] p-6 text-center text-white"
        >
          <img
            src="/awaed-logo.webp"
            alt="عوايد العقارية"
            className="mx-auto mb-5 h-20 rounded bg-white p-2"
          />
          <p className="text-[#F7CE1C] text-xl">
            {kind === "private" ? "دعوة خاصة" : "دعوة عامة"}
          </p>
          {kind === "private" && (
            <p className="my-4 break-words text-xl font-bold">
              الأستاذ / {guest || "اسم الضيف"}
            </p>
          )}
          <p>{greeting.trim()}</p>
          <h2 className="my-4 text-3xl font-bold">الدوحة هيلز</h2>
          <img
            src="/doha-hills/concept-overview.webp"
            alt="تصور مستقبلي للمشروع"
            className="w-full rounded"
          />
          <p className="text-xs">تصور مستقبلي للمشروع</p>
          <p className="my-4 text-[#F7CE1C]">{dohaOpening.dateLabel}</p>
          <p>{dohaOpening.hoursLabel}</p>
          {isOpeningTime(time) && <p>وقت اللقاء المقترح <bdi>{time}</bdi></p>}
          <p>شمال جدة</p>
          <p>حضوركم يشرفنا ويزيد افتتاحنا تميزًا.</p>
          <p>عوايد العقارية · Awaed Real Estate</p>
          {qr && (
            <img src={qr} alt="رمز الموقع" className="mx-auto my-3 w-24" />
          )}
          <p className="mt-4">awaedreal.sa</p>
        </div>
      </div>
    </div>
  );
}
