export const stationProjects = {
  "al-bashayer": {
    ar: {
      name: "محطة أرامكو – البشاير",
      offer: "تأجير المحلات التجارية",
      description: "محلات تجارية للتأجير ضمن مشروع محطة البشاير. للاستفسار عن الوحدات وشروط التأجير، تواصل مع فريق المبيعات.",
      inquiry: "أرغب في الاستفسار عن تأجير محل تجاري في محطة أرامكو – البشاير.",
    },
    en: {
      name: "Aramco Station – Al Bashayer",
      offer: "Retail units for lease",
      description: "Retail units for lease at Al Bashayer Station. Contact our sales team for unit availability and lease terms.",
      inquiry: "I would like to enquire about leasing a retail unit at Aramco Station – Al Bashayer.",
    },
  },
  dhahban: {
    ar: {
      name: "محطة ذهبان",
      offer: "المشروع معروض للبيع بالكامل",
      description: "فرصة استثمارية في القطاع التجاري، يشمل البيع كامل مشروع محطة ذهبان. يسعد فريق المبيعات بخدمتكم واستقبال استفساراتكم.",
      inquiry: "أرغب في الاستفسار عن شراء مشروع محطة ذهبان.",
    },
    en: {
      name: "Dhahban Station",
      offer: "Entire project offered for sale",
      description: "A commercial real estate opportunity encompassing the entire Dhahban Station project. Our sales team welcomes your enquiries.",
      inquiry: "I would like to enquire about buying the Dhahban Station project.",
    },
  },
};

export function isStationProject(value: string): value is keyof typeof stationProjects {
  return Object.hasOwn(stationProjects, value);
}
