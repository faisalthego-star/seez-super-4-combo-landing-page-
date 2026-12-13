export type SiteSettings = {
  productName: string;
  headline: string;
  description: string;
  price: number;
  buttonLabel: string;
  productImageUrl: string;
  whatsappNumber: string;
};

export const defaultSiteSettings: SiteSettings = {
  productName: "SEEZ Super 4 Combo",
  headline: "৪টি ভিন্ন প্রিমিয়াম পারফিউম",
  description: "প্রতিটি মুহূর্তের জন্য চারটি ইউনিক সিগনেচার—একটি প্রিমিয়াম বক্সে।",
  price: 799,
  buttonLabel: "আজই অর্ডার করুন",
  productImageUrl: "",
  whatsappNumber: "8801892753543",
};
