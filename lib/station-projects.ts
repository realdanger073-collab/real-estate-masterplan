export const stationProjects = {
  "al-bashayer": {
    ar: {
      name: "محطة أرامكو – البشاير",
      offer: "تأجير المحلات التجارية",
      description: "تستقبل عوايد العقارية الاستفسارات عن تأجير المحلات التجارية في محطة أرامكو – البشاير. تواصل مع الفريق لمعرفة المحلات المطروحة وشروط التأجير.",
      inquiry: "أرغب في الاستفسار عن تأجير محل تجاري في محطة أرامكو – البشاير.",
    },
    en: {
      name: "Aramco Station – Al Bashayer",
      offer: "Retail units for lease",
      description: "Awaed Real Estate welcomes enquiries about leasing retail units at Aramco Station – Al Bashayer. Contact the team for availability and lease terms.",
      inquiry: "I would like to enquire about leasing a retail unit at Aramco Station – Al Bashayer.",
    },
  },
  dhahban: {
    ar: {
      name: "محطة ذهبان",
      offer: "المشروع معروض للبيع بالكامل",
      description: "تعرض عوايد العقارية مشروع محطة ذهبان للبيع بالكامل. تواصل مع الفريق للاستفسار عن تفاصيل المشروع وإجراءات البيع.",
      inquiry: "أرغب في الاستفسار عن شراء مشروع محطة ذهبان.",
    },
    en: {
      name: "Dhahban Station",
      offer: "Entire project offered for sale",
      description: "Awaed Real Estate is offering the entire Dhahban Station project for sale. Contact the team for project details and information about the sale process.",
      inquiry: "I would like to enquire about buying the Dhahban Station project.",
    },
  },
};

export function isStationProject(value: string): value is keyof typeof stationProjects {
  return Object.hasOwn(stationProjects, value);
}
