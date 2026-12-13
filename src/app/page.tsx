"use client";

import Image from "next/image";
import { FormEvent, useState } from "react";

const perfumes = [
  { name: "Vampire Blood", note: "Dark & seductive", tone: "blood" },
  { name: "Moon Monster", note: "Fresh & mysterious", tone: "moon" },
  { name: "Love You", note: "Men's signature", tone: "blue" },
  { name: "Love You", note: "Women's elegance", tone: "pink" },
];

export default function Home() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const order = {
      name: String(formData.get("name") || ""),
      phone: String(formData.get("phone") || ""),
      address: String(formData.get("address") || ""),
      product: "SEEZ Super 4 Combo",
      price: 799,
      quantity: 1,
      payment: "Cash on Delivery",
      delivery: "Free",
    };

    setSubmitting(true);

    try {
      await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order),
      });
    } catch {
      // WhatsApp remains the order fallback if the sheet webhook is unavailable.
    }

    const message = [
      "আসসালামু আলাইকুম, আমি এই অর্ডারটি কনফার্ম করতে চাই:",
      "",
      `*Product:* ${order.product}`,
      `*Price:* ৳${order.price}`,
      `*Name:* ${order.name}`,
      `*Phone:* ${order.phone}`,
      `*Address:* ${order.address}`,
      "*Payment:* Cash on Delivery",
      "*Delivery:* Free",
    ].join("\n");

    setSubmitting(false);
    setSubmitted(true);
    window.open(
      `https://wa.me/8801892753543?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <main>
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
          <h1>৪টি ভিন্ন <em>প্রিমিয়াম</em> পারফিউম</h1>
          <p className="hero-copy">
            প্রতিটি মুহূর্তের জন্য চারটি ইউনিক সিগনেচার—একটি প্রিমিয়াম বক্সে।
          </p>
          <div className="hero-actions">
            <a className="primary-button" href="#order">আজই অর্ডার করুন <span>→</span></a>
            <div className="price">
              <small>সুপার অফার</small>
              <strong><b>৳</b>799</strong>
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
          <div className="bottle-stage">
            {perfumes.map((perfume, index) => (
              <div className={`bottle bottle-${index + 1} ${perfume.tone}`} key={`${perfume.name}-${index}`}>
                <div className="cap" />
                <div className="bottle-neck" />
                <div className="glass">
                  <div className="liquid" />
                  <span className="bottle-mark">S<span>EE</span>Z</span>
                  <small>{index === 2 ? "LOVE YOU MEN" : index === 3 ? "LOVE YOU WOMEN" : perfume.name}</small>
                </div>
              </div>
            ))}
          </div>
          <div className="gift-tag">
            <span>FREE</span>
            Surprise Gift
          </div>
        </div>
      </section>

      <section className="benefits" aria-label="Offer benefits">
        <div><strong>৪টি</strong><span>ভিন্ন পারফিউম</span></div>
        <div><strong>১০ml</strong><span>প্রতি পারফিউম</span></div>
        <div><strong>৪০ml</strong><span>মোট ভলিউম</span></div>
        <div><strong>৭৯৯৳</strong><span>একটি বক্সে</span></div>
      </section>

      <section className="collection" id="collection">
        <div className="section-heading">
          <p>THE COLLECTION</p>
          <h2>চারটি ভিন্ন <span>মুড</span></h2>
        </div>
        <div className="perfume-grid">
          {perfumes.map((perfume, index) => (
            <article className={`perfume-card card-${perfume.tone}`} key={`${perfume.name}-${index}`}>
              <div className="card-number">0{index + 1}</div>
              <div className="mini-bottle">
                <div className="mini-cap" />
                <div className="mini-glass">
                  <div>S<span>EE</span>Z</div>
                </div>
              </div>
              <h3>{index === 2 ? "Love You — Men's" : index === 3 ? "Love You — Women's" : perfume.name}</h3>
              <p>{perfume.note}</p>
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
              <h3>অর্ডারটি গ্রহণ করা হয়েছে!</h3>
              <p>শীঘ্রই আমাদের প্রতিনিধি ফোনে যোগাযোগ করবেন।</p>
              <button type="button" onClick={() => setSubmitted(false)}>আরেকটি অর্ডার</button>
            </div>
          ) : (
            <form onSubmit={submitOrder}>
              <div className="form-head">
                <div>
                  <small>SEEZ SUPER 4 COMBO</small>
                  <strong>৳799</strong>
                </div>
                <span>FREE DELIVERY</span>
              </div>
              <label>
                আপনার নাম
                <input name="name" type="text" placeholder="নাম লিখুন" required />
              </label>
              <label>
                মোবাইল নাম্বার
                <input name="phone" type="tel" placeholder="01XXXXXXXXX" pattern="01[0-9]{9}" required />
              </label>
              <label>
                সম্পূর্ণ ঠিকানা
                <textarea name="address" placeholder="গ্রাম/এলাকা, থানা, জেলা" required />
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
