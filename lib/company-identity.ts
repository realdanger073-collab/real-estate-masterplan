export const companyIdentity = {
  ar: {
    name: "عوايد العقارية",
    slogan: "نُسوّق الفرص ونصنع القيمة",
    about: "تهدف عوايد العقارية إلى تسويق الفرص الاستثمارية، وبناء علاقات استراتيجية مع المطورين والمستثمرين، وتطوير الأراضي الخام بما يسهم في تعزيز قيمة الأصول العقارية وتحويل الفرص إلى مشاريع واعدة.",
    vision: "أن نكون علامة عقارية موثوقة ومميزة في تقديم الفرص الاستثمارية والتسويقية والتطويرية في السوق السعودي.",
    mission: "تقديم خدمات تسويقية عقارية، وإيجاد الفرص والحلول التطويرية للأراضي الخام، تقوم على المصداقية والشفافية وفهم احتياجات السوق والمستثمرين.",
    values: ["المصداقية والشفافية","الاحترافية في العمل","بناء علاقات طويلة الأمد","اقتناص الفرص الاستثمارية","الالتزام بالجودة والتميز"],
    fields: ["تطوير الأراضي الخام وتطوير البنية التحتية","التسويق العقاري","تسويق الأراضي والمخططات","التسويق للمطورين العقاريين","تسويق الفرص الاستثمارية","تسويق العقارات التجارية والسكنية"],
  },
  en: {
    name: "Awaed Real Estate",
    slogan: "We market opportunities and create value",
    about: "Awaed Real Estate aims to market investment opportunities, build strategic relationships with developers and investors, and develop raw land to enhance real estate asset value and turn opportunities into promising projects.",
    vision: "To be a trusted and distinctive real estate brand presenting investment, marketing and development opportunities in the Saudi market.",
    mission: "To deliver real estate marketing services and identify opportunities and development solutions for raw land, founded on credibility, transparency and an understanding of market and investor needs.",
    values: ["Credibility and transparency","Professionalism","Long-term relationships","Identifying investment opportunities","Commitment to quality and excellence"],
    fields: ["Raw land and infrastructure development","Real estate marketing","Land and masterplan marketing","Marketing for real estate developers","Investment opportunity marketing","Commercial and residential property marketing"],
  },
} as const;

// Official public office location; not a project or parcel location.
export const companyOffice = {
  mapUrl: "https://maps.app.goo.gl/c8E3TzZaRRAFLVpo7?g_st=ic",
  ar: { address: "شارع عمرو بن معد، حي طيبة، جدة 23835، المملكة العربية السعودية", streetAddress: "شارع عمرو بن معد، حي طيبة", locality: "جدة" },
  en: { address: "Amr Bin Maad Street, Taiba, Jeddah 23835, Saudi Arabia", streetAddress: "Amr Bin Maad Street, Taiba", locality: "Jeddah" },
  postalCode: "23835",
  country: "SA",
} as const;
