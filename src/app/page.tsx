"use client";

import Image from "next/image";
import Script from "next/script";
import { FormEvent, useEffect, useRef, useState } from "react";
import { defaultSiteSettings, type SiteSettings } from "@/lib/site-settings";

type MetaPixelEventName = "Purchase" | "Lead";
type MetaPixelEventData = {
  value: number;
  currency: "BDT";
  order_id: string;
};

declare global {
  interface Window {
    fbq?: (
      method: string,
      event: MetaPixelEventName,
      data: MetaPixelEventData,
    ) => void;
  }
}

const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() || "";
const metaPixelEnabled = /^\d+$/.test(metaPixelId);

const perfumes = [
  {
    name: "Vampire Blood",
    label: "VAMPIRE BLOOD",
    mood: "Dark & seductive",
    profile: ["Dark", "Warm", "Seductive"],
    tone: "blood",
  },
  {
    name: "Moon Monster",
    label: "MOON MONSTER",
    mood: "Fresh & mysterious",
    profile: ["Fresh", "Cool", "Mysterious"],
    tone: "moon",
  },
  {
    name: "Love You — Men's",
    label: "LOVE YOU MEN",
    mood: "Men's signature",
    profile: ["Clean", "Signature", "Confident"],
    tone: "blue",
  },
  {
    name: "Love You — Women's",
    label: "LOVE YOU WOMEN",
    mood: "Women's elegance",
    profile: ["Soft", "Feminine", "Elegant"],
    tone: "pink",
  },
];

export default function Home() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(defaultSiteSettings);
  const [confirmation, setConfirmation] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState("");
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const pendingMetaPixelEvents = useRef<
    Array<{ eventName: MetaPixelEventName; data: MetaPixelEventData }>
  >([]);

  function trackMetaPixelEvent(eventName: MetaPixelEventName, data: MetaPixelEventData) {
    if (!metaPixelEnabled) return;
    if (window.fbq) {
      window.fbq("track", eventName, data);
    } else {
      pendingMetaPixelEvents.current.push({ eventName, data });
    }
  }

  useEffect(() => {
    fetch("/api/content", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { settings?: Partial<SiteSettings> }) => {
        if (data.settings) setSiteSettings({ ...defaultSiteSettings, ...data.settings });
      })
      .catch(() => undefined);
  }, []);

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const order = {
      name: String(formData.get("name") || ""),
      phone: String(formData.get("phone") || ""),
      address: String(formData.get("address") || ""),
      quantity: Number(formData.get("quantity") || 1),
      product: siteSettings.productName,
    };

    setSubmitting(true);

    let orderNumber = "";
    let orderValue = siteSettings.price * order.quantity;
    let orderError = "";
    try {
      const response = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order),
      });
      const result = await response.json() as {
        orderNumber?: string;
        price?: number;
        error?: string;
      };
      if (!response.ok) {
        throw new Error(result.error || "অর্ডারটি সেভ করা যায়নি");
      }
      orderNumber = result.orderNumber || "";
      if (typeof result.price === "number") orderValue = result.price;
    } catch (error) {
      orderError = error instanceof Error ? error.message : "অর্ডারটি সেভ করা যায়নি";
    }

    if (orderNumber) {
      const eventData: MetaPixelEventData = {
        value: orderValue,
        currency: "BDT",
        order_id: orderNumber,
      };
      trackMetaPixelEvent("Purchase", eventData);
      trackMetaPixelEvent("Lead", eventData);
    }

    const message = [
      "আসসালামু আলাইকুম, আমি এই অর্ডারটি কনফার্ম করতে চাই:",
      "",
      `*Product:* ${order.product}`,
      `*Quantity:* ${order.quantity} box${order.quantity > 1 ? "es" : ""}`,
      `*Total:* ৳${siteSettings.price * order.quantity}`,
      `*Name:* ${order.name}`,
      `*Phone:* ${order.phone}`,
      `*Address:* ${order.address}`,
      ...(orderNumber ? [`*Order ID:* ${orderNumber}`] : []),
      "*Payment:* Cash on Delivery",
      "*Delivery:* Free",
    ].join("\n");

    setWhatsappUrl(
      `https://wa.me/${siteSettings.whatsappNumber}?text=${encodeURIComponent(message)}`,
    );
    setConfirmation(
      orderNumber
        ? `অর্ডারটি কনফার্ম হয়েছে। আপনার Order ID: ${orderNumber}`
        : `অর্ডারটি সার্ভারে সেভ হয়নি: ${orderError}। চাইলে WhatsApp-এ মেসেজ পাঠিয়ে অর্ডারটি নিশ্চিত করুন।`,
    );
    setSubmitting(false);
    setSubmitted(true);
  }

  return (
    <main>
      {metaPixelEnabled && (
        <Script
          id="meta-pixel"
          strategy="afterInteractive"
          onReady={() => {
            const queuedEvents = pendingMetaPixelEvents.current;
            pendingMetaPixelEvents.current = [];
            queuedEvents.forEach(({ eventName, data }) => {
              window.fbq?.("track", eventName, data);
            });
          }}
          dangerouslySetInnerHTML={{
            __html: `
              !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${metaPixelId}');
              fbq('track', 'PageView');
            `,
          }}
        />
      )}
      <nav className="nav">
        <a className="brand" href="#" aria-label="SEEZ home">
          <Image src="/seez-logo.png" alt="SEEZ" width={138} height={42} priority />
        </a>
        <a className="nav-cta" href="#order">অর্ডার করুন</a>
      </nav>

      <section className="hero">
        <div className="hero-glow glow-one" />
        <div className="hero-glow glow-two" />
        <div className="hero-content">
          <p className="eyebrow"><span /> LIMITED COMBO OFFER</p>
          <h1>{siteSettings.headline}</h1>
          <p className="hero-copy">
            {siteSettings.description}
          </p>
          <div className="hero-actions">
            <a className="primary-button" href="#order">{siteSettings.buttonLabel} <span>→</span></a>
            <div className="price">
              <small>সুপার অফার</small>
              <strong><b>৳</b>{siteSettings.price}</strong>
            </div>
          </div>
          <div className="trust-row">
            <span>✓ Cash on Delivery</span>
            <span>✓ Free Delivery</span>
            <span>✓ Surprise Gift</span>
          </div>
        </div>

        <div className="hero-visual" aria-label="SEEZ Super 4 perfume combo">
          <div className="offer-ring">SUPER<br /><b>4</b></div>
          {siteSettings.productImageUrl ? (
            <div
              className="hero-product-image"
              role="img"
              aria-label={siteSettings.productName}
              style={{ backgroundImage: `url(${JSON.stringify(siteSettings.productImageUrl)})` }}
            />
          ) : (
            <div className="bottle-stage">
              {perfumes.map((perfume, index) => (
                <div className={`bottle bottle-${index + 1} ${perfume.tone}`} key={`${perfume.name}-${index}`}>
                  <div className="cap" />
                  <div className="bottle-neck" />
                  <div className="glass">
                    <div className="liquid" />
                    <span className="bottle-mark">S<span>EE</span>Z</span>
                    <small>{perfume.label}</small>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="gift-tag">
            <span>FREE</span>
            Surprise Gift
          </div>
        </div>
        <div className="hero-scent-rail" aria-label="Four perfume scent profiles">
          {perfumes.map((perfume, index) => (
            <div className={`hero-scent-item scent-${perfume.tone}`} key={perfume.name}>
              <span className="hero-scent-number">0{index + 1}</span>
              <div>
                <strong>{perfume.name}</strong>
                <small>{perfume.profile.join(" · ")}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="benefits" aria-label="Offer benefits">
        <div><strong>৪টি</strong><span>ভিন্ন পারফিউম</span></div>
        <div><strong>১০ml</strong><span>প্রতি পারফিউম</span></div>
        <div><strong>৪০ml</strong><span>মোট ভলিউম</span></div>
        <div><strong>{siteSettings.price}৳</strong><span>একটি বক্সে</span></div>
      </section>

      <section className="collection" id="collection">
        <div className="section-heading">
          <p>THE COLLECTION</p>
          <h2>চারটি ভিন্ন <span>মুড</span></h2>
        </div>
        <div className="perfume-grid">
          {perfumes.map((perfume, index) => (
            <article className={`perfume-card card-${perfume.tone}`} key={perfume.name}>
              <div className="card-kicker">
                <span className="card-scent-dot" />
                10 ML · FRAGRANCE
              </div>
              <div className="card-number">0{index + 1}</div>
              <div className="mini-bottle">
                <div className="mini-cap" />
                <div className="mini-neck" />
                <div className="mini-glass">
                  <strong>S<span>EE</span>Z</strong>
                  <small>{perfume.label}</small>
                </div>
              </div>
              <div className="perfume-details">
                <h3>{perfume.name}</h3>
                <p className="fragrance-mood">{perfume.mood}</p>
                <div className="note-list" aria-label={`${perfume.name} scent profile`}>
                  {perfume.profile.map((trait) => <span key={trait}>{trait}</span>)}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="order-section" id="order">
        <div className="order-copy">
          <p className="eyebrow"><span /> ORDER NOW</p>
          <h2>আপনার কম্বো <em>বক্সটি</em> বুক করুন</h2>
          <ul>
            <li><span>01</span>সম্পূর্ণ ক্যাশ অন ডেলিভারি</li>
            <li><span>02</span>সারা বাংলাদেশে ফ্রি ডেলিভারি</li>
            <li><span>03</span>প্রিমিয়াম প্যাকেজিং ও সারপ্রাইজ গিফট</li>
          </ul>
        </div>

        <div className="order-card">
          {submitted ? (
            <div className="success">
              <div className="success-icon">✓</div>
              <h3>{confirmation.startsWith("অর্ডারটি কনফার্ম") ? "অর্ডার কনফার্ম হয়েছে" : "অর্ডার সেভ হয়নি"}</h3>
              <p role="status">{confirmation}</p>
              {whatsappUrl && <a className="whatsapp-order-link" href={whatsappUrl} target="_blank" rel="noreferrer">WhatsApp-এ মেসেজ পাঠান ↗</a>}
              <button type="button" onClick={() => setSubmitted(false)}>আরেকটি অর্ডার</button>
            </div>
          ) : (
            <form onSubmit={submitOrder}>
              <div className="form-head">
                <div>
                  <small>SEEZ SUPER 4 COMBO</small>
                  <strong>৳{siteSettings.price * selectedQuantity}</strong>
                </div>
                <span>FREE DELIVERY</span>
              </div>
              <label>
                আপনার নাম
                <input name="name" type="text" placeholder="নাম লিখুন" required />
              </label>
              <label>
                মোবাইল নাম্বার
                <input name="phone" type="tel" inputMode="numeric" placeholder="01XXXXXXXXX" pattern="01[0-9]{9}" minLength={11} maxLength={11} required />
              </label>
              <label>
                সম্পূর্ণ ঠিকানা
                <textarea name="address" placeholder="গ্রাম/এলাকা, থানা, জেলা" required />
              </label>
              <label>
                বক্সের পরিমাণ
                <select
                  name="quantity"
                  value={selectedQuantity}
                  onChange={(event) => setSelectedQuantity(Number(event.target.value))}
                  required
                >
                  <option value={1}>১ বক্স — ৳{siteSettings.price}</option>
                  <option value={2}>২ বক্স — ৳{siteSettings.price * 2}</option>
                  <option value={3}>৩ বক্স — ৳{siteSettings.price * 3}</option>
                </select>
              </label>
              <button className="submit-button" type="submit" disabled={submitting}>
                {submitting ? "অর্ডার প্রসেস হচ্ছে..." : "অর্ডার কনফার্ম করুন"} <span>→</span>
              </button>
              <p className="delivery-note">🔒 অর্ডারে কোনো অ্যাডভান্স পেমেন্ট লাগবে না</p>
            </form>
          )}
        </div>
      </section>

      <footer>
        <Image src="/seez-logo.png" alt="SEEZ" width={112} height={34} />
        <p>Little is enough.</p>
      </footer>
    </main>
  );
}
