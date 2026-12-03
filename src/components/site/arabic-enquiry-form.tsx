"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { deskContact, deskForContext } from "@/lib/swk";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";

const AR_TOPICS = [
  { value: "investment", label: "مشاريع على الخارطة وإطلاقات المطورين" },
  { value: "buying", label: "شراء عقار جاهز في دبي" },
  { value: "renting", label: "الإيجار السنوي وتسجيل إيجاري" },
  { value: "selling", label: "بيع أو تأجير عقاري (نموذج A)" },
  { value: "advisory", label: "الإقامة الذهبية أو التمويل العقاري" },
  { value: "general", label: "استفسار عام" },
] as const;

type TopicValue = (typeof AR_TOPICS)[number]["value"];

export function ArabicEnquiryForm() {
  const uid = useId();
  const loadedAtRef = useRef<number>(0);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<TopicValue>("investment");
  const [message, setMessage] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; phone?: string }>({});
  const [refId, setRefId] = useState<string | null>(null);

  useEffect(() => {
    loadedAtRef.current = Date.now();
  }, []);

  const desk = deskContact(deskForContext(topic));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const nextErrors: { name?: string; phone?: string } = {};

    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();

    if (cleanName.length < 2) {
      nextErrors.name = "يرجى إدخال الاسم الكامل.";
    }
    if (cleanPhone.replace(/\D/g, "").length < 7) {
      nextErrors.phone = "يرجى إدخال رقم هاتف أو واتساب صحيح مع رمز الدولة.";
    }

    setFieldErrors(nextErrors);
    if (nextErrors.name) {
      nameRef.current?.focus();
      return;
    }
    if (nextErrors.phone) {
      phoneRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          phone: cleanPhone,
          email: cleanEmail || undefined,
          inquiryType: topic,
          subject: AR_TOPICS.find((t) => t.value === topic)?.label ?? "استفسار باللغة العربية",
          message: message.trim() || "طلب تواصل باللغة العربية من صفحة تواصل معنا.",
          sourcePage: "/ar/contact",
          companyWebsite,
          formLoadedAt: loadedAtRef.current || Date.now() - 5000,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        referenceId?: string;
        error?: string;
      } | null;

      if (!res.ok || !data?.ok) {
        setError(data?.error || "تعذّر إرسال الطلب حاليًا. يمكنك مراسلتنا مباشرة عبر واتساب.");
        return;
      }

      setRefId(data.referenceId || "SWK-ENQ-AR");
    } catch {
      setError("حدث خطأ في الاتصال. يمكنك مراسلتنا مباشرة عبر واتساب.");
    } finally {
      setSubmitting(false);
    }
  }

  if (refId) {
    const waText = encodeURIComponent(
      `مرحبًا إس دبليو كي العقارية، أرسلت للتو استفسارًا برقم مرجعي ${refId} وأرغب في المتابعة.`
    );
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-emerald-600/25 bg-white p-6 sm:p-8 shadow-[0_16px_44px_rgba(12,56,96,0.08)]"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold text-[#156ea1]">رقم المرجع: {refId}</p>
            <h2 className="mt-1 text-xl font-bold text-[#0e1925]">تم استلام طلبك بنجاح</h2>
            <p className="mt-2 text-sm leading-[1.8] text-[#3a4756]">
              تم توجيه رسالتك إلى مستشارنا الناطق بالعربية في مكتب شارع الشيخ زايد. نتواصل معك خلال ساعتين ضمن ساعات العمل الرسمية في دبي.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={`${desk.whatsappUrl}?text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-[#06130b] transition-colors hover:bg-[#1fb857]"
              >
                <WhatsAppIcon className="h-4 w-4" />
                متابعة عبر واتساب
              </a>
              <button
                type="button"
                onClick={() => {
                  setRefId(null);
                  setMessage("");
                }}
                className="cursor-pointer rounded-full border border-black/15 px-5 py-2.5 text-sm font-medium text-[#0e1925] hover:bg-[#f4f8fb]"
              >
                إرسال استفسار آخر
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-2xl border border-white/85 bg-white/92 p-6 sm:p-8 shadow-[0_18px_48px_rgba(12,56,96,0.09)] backdrop-blur-xl"
    >
      <div>
        <h2 className="text-2xl font-bold text-[#0e1925]">أرسل استفسارك مباشرة</h2>
        <p className="mt-1.5 text-sm leading-[1.8] text-[#475569]">
          اكتب المنطقة أو المطور والميزانية التقريبية بالدرهم وسنرسل لك مقارنة واضحة وخطة السداد المعتمدة.
        </p>
      </div>

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${uid}-hp`}>الموقع الإلكتروني</label>
        <input
          id={`${uid}-hp`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={companyWebsite}
          onChange={(e) => setCompanyWebsite(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-name`} className="block text-xs font-semibold text-[#0e1925]">
            الاسم الكامل <span className="text-red-600">*</span>
          </label>
          <input
            ref={nameRef}
            id={`${uid}-name`}
            type="text"
            required
            autoComplete="name"
            aria-invalid={Boolean(fieldErrors.name)}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
            }}
            placeholder="مثال: أحمد المنصوري"
            className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-sm text-[#0e1925] outline-none transition focus:border-[#156ea1]"
          />
          {fieldErrors.name ? (
            <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.name}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor={`${uid}-phone`} className="block text-xs font-semibold text-[#0e1925]">
            رقم الهاتف أو واتساب <span className="text-red-600">*</span>
          </label>
          <input
            ref={phoneRef}
            id={`${uid}-phone`}
            type="tel"
            dir="ltr"
            required
            autoComplete="tel"
            aria-invalid={Boolean(fieldErrors.phone)}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: undefined }));
            }}
            placeholder="+971 5X XXX XXXX"
            className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-left text-sm text-[#0e1925] outline-none transition focus:border-[#156ea1]"
          />
          {fieldErrors.phone ? (
            <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.phone}</p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-email`} className="block text-xs font-semibold text-[#0e1925]">
            البريد الإلكتروني (اختياري)
          </label>
          <input
            id={`${uid}-email`}
            type="email"
            dir="ltr"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-left text-sm text-[#0e1925] outline-none transition focus:border-[#156ea1]"
          />
        </div>

        <div>
          <label htmlFor={`${uid}-topic`} className="block text-xs font-semibold text-[#0e1925]">
            نوع الاستفسار
          </label>
          <select
            id={`${uid}-topic`}
            value={topic}
            onChange={(e) => setTopic(e.target.value as TopicValue)}
            className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-sm text-[#0e1925] outline-none transition focus:border-[#156ea1]"
          >
            {AR_TOPICS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor={`${uid}-msg`} className="block text-xs font-semibold text-[#0e1925]">
          تفاصيل طلبك (المنطقة، المطور، الميزانية)
        </label>
        <textarea
          id={`${uid}-msg`}
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="مثال: أبحث عن شقة غرفتين في خور دبي أو خطة سداد 1% شهريًا من دانوب بميزانية 2 مليون درهم..."
          className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-sm leading-[1.8] text-[#0e1925] outline-none transition focus:border-[#156ea1]"
        />
      </div>

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0e1925] px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#156ea1] disabled:opacity-60"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>{submitting ? "جاري الإرسال..." : "إرسال الطلب"}</span>
        </button>
        <p className="text-xs text-[#475569]">
          لا ترسل صور الجواز أو البيانات البنكية عبر النموذج.
        </p>
      </div>
    </form>
  );
}
