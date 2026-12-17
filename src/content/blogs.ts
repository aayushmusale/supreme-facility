/** Local article summaries adapted from company blog topics. Review claims and approve copy before publication. */
export type BlogPost = {
  slug: string;
  title: string;
  /** Shorter title for the browser tab and search results (about 50 characters). Falls back to `title`. */
  seoTitle?: string;
  date: string;
  dateLabel: string;
  excerpt: string;
  sections: { heading?: string; paragraphs: string[] }[];
};

export const blogPosts: BlogPost[] = [
  {
    slug: "a-moment-of-pride-for-the-supreme-family",
    title: "A Moment of Pride for the Supreme Family",
    date: "2025-12-02",
    dateLabel: "2 December 2025",
    excerpt: "A company milestone celebrates CEO Amol Shingate’s doctoral studies in leadership.",
    sections: [{ paragraphs: ["Supreme Facility Management shared the completion of a doctorate by CEO Amol Shingate at the Swiss School of Business and Management in Geneva. His research focused on leadership and the growth of small and medium-sized businesses.", "The milestone followed three years of study and reflection. The company described it as part of Shingate’s continuing interest in leadership, learning, and sustainable business growth."] }],
  },
  {
    slug: "the-unseen-impact-of-soft-services-on-workplace-experience",
    title: "The Unseen Impact of Soft Services on Workplace Experience",
    date: "2025-10-13",
    dateLabel: "13 October 2025",
    excerpt: "A look at how day-to-day support services shape the experience of a workplace.",
    sections: [
      { paragraphs: ["Workplace experience is shaped by many everyday details. Housekeeping, pantry support, helpdesk and mailroom operations, guest house management, and landscaping all contribute to how a space feels and functions.", "These services support cleanliness, comfort, communication, and the smooth flow of work. Coordinated well, they can help create a workplace that feels cared for by employees and visitors alike."] },
      { heading: "Services that support the working day", paragraphs: ["Housekeeping helps maintain shared spaces. Pantry teams support daily hospitality, while helpdesk and mailroom services help people and information move through an organisation.", "Guest house management and landscaping extend that experience beyond the office floor, contributing to the welcome visitors receive and the way a site is maintained."] },
    ],
  },
  {
    slug: "the-importance-of-landscaping-in-facility-management",
    title: "The Importance of Landscaping in Facility Management",
    date: "2025-10-13",
    dateLabel: "13 October 2025",
    excerpt: "Landscaping can influence a site’s first impression, daily experience, and use of outdoor space.",
    sections: [
      { paragraphs: ["A facility’s outdoor areas are often among the first spaces that employees and visitors encounter. Maintained lawns, planting, and pathways can contribute to a site’s appearance and reflect the care given to its surroundings.", "Landscaping also affects the people who use a site every day. The article discusses green spaces as part of the experience of workplaces, hospitality settings, and healthcare facilities."] },
      { heading: "Planning for the site", paragraphs: ["A considered landscaping plan takes account of the organisation’s setting, the flow of visitors, and the character of the architecture. The article highlights gardening practices, water use, seasonal maintenance, and staff presentation as part of that work.", "In facility management, landscaping is part of the wider environment people experience, alongside the systems and services that keep a property operating."] },
    ],
  },
  {
    slug: "how-soft-services-define-the-guest-experience-in-modern-hospitality",
    title: "How Soft Services Define the Guest Experience in Modern Hospitality",
    seoTitle: "Soft Services and Guest Experience in Hospitality",
    date: "2025-09-12",
    dateLabel: "12 September 2025",
    excerpt: "Housekeeping, pantry, laundry, and stewarding services all contribute to a guest’s stay.",
    sections: [
      { paragraphs: ["A guest’s impression of a hospitality venue is shaped by the details throughout their visit. Clean shared spaces, a welcoming reception, and reliable support services all contribute to that experience.", "Soft services often work behind the scenes, yet guests encounter their results in the condition of a lobby, the care of linens, and the way refreshments and other requests are handled."] },
      { heading: "The details behind a stay", paragraphs: ["Housekeeping helps maintain rooms and shared areas. Pantry teams support food and beverage service, while laundry and linen teams handle items guests rely on throughout a stay.", "Kitchen stewarding supports hygiene and equipment care behind the scenes. Together, these functions help hospitality operations deliver a consistent experience across the guest journey."] },
    ],
  },
  {
    slug: "the-human-touch-in-hospitality-why-trained-professionals-matter",
    title: "The Human Touch in Hospitality: Why Trained Professionals Matter",
    seoTitle: "The Human Touch in Hospitality",
    date: "2025-09-01",
    dateLabel: "1 September 2025",
    excerpt: "Training and thoughtful service help turn routine hospitality tasks into positive guest interactions.",
    sections: [
      { paragraphs: ["Technology can support hospitality operations, but many guest interactions still depend on people. A welcome, a thoughtful response, or careful attention to a room can shape how a guest remembers their stay.", "The article describes training as a way to build service skills, communication, and confidence in frontline roles."] },
      { heading: "Learning for service roles", paragraphs: ["Role-specific practice, scenario-based learning, and communication skills can help prepare teams for the situations they meet at work. The article also highlights the Supreme Training Centre and its focus on housekeeping, safety, hygiene, guest etiquette, and attention to detail.", "Well-supported employees can represent a hospitality brand through the quality and care they bring to everyday service."] },
    ],
  },
  {
    slug: "sustainable-facility-management-in-manufacturing",
    title: "Sustainable Facility Management in Manufacturing: How Supreme Drives Eco-Friendly Operations",
    seoTitle: "Sustainable Facility Management in Manufacturing",
    date: "2025-08-29",
    dateLabel: "29 August 2025",
    excerpt: "The article explores ways facility operations can account for energy, water, waste, and cleaning practices.",
    sections: [
      { paragraphs: ["Manufacturing facilities use energy, water, and materials as part of daily operations. Facility management can help organisations monitor how these resources are used and identify opportunities to reduce avoidable waste.", "The article outlines operational approaches such as energy monitoring, water conservation, waste segregation, reusable materials, and cleaning products selected with environmental impact in mind."] },
      { heading: "Sustainability in daily operations", paragraphs: ["Mechanised equipment, awareness programmes, and tracking of utilities are among the practices discussed. The article presents these as ways to bring environmental considerations into routine facility work.", "The right measures depend on a site’s operations and should be assessed against its requirements and applicable standards."] },
    ],
  },
  {
    slug: "the-future-of-technology-in-facility-management-in-manufacturing-industry",
    title: "The Future of Technology in Facility Management in Manufacturing Industry",
    seoTitle: "Technology in Facility Management for Manufacturing",
    date: "2025-08-25",
    dateLabel: "25 August 2025",
    excerpt: "Connected systems and automation can help teams monitor and manage complex production environments.",
    sections: [
      { paragraphs: ["As manufacturing facilities become more complex, technology can give operations teams better visibility into equipment and work processes. Automation can support repetitive tasks, while monitoring tools can help teams notice issues that need attention.", "The article discusses connected sensors, data dashboards, energy monitoring, and digital hygiene tools as examples of technology used in facility operations."] },
      { heading: "Technology that supports teams", paragraphs: ["Information from assets and operational workflows can help supervisors plan maintenance and make decisions. The article frames technology as a tool that can strengthen people’s work, rather than replace the expertise of facility teams.", "Any technology programme should be selected for the site’s needs and implemented with appropriate training and oversight."] },
    ],
  },
  {
    slug: "why-on-demand-facility-services-are-non-negotiable-in-a-crisis",
    title: "Why On-Demand Facility Services Are Non-Negotiable in a Crisis",
    seoTitle: "Why On-Demand Facility Services Matter in a Crisis",
    date: "2025-08-23",
    dateLabel: "23 August 2025",
    excerpt: "Rapid-response facility support can help organisations respond to unexpected operational needs.",
    sections: [
      { paragraphs: ["Unexpected events can interrupt normal facility operations and require support beyond planned maintenance schedules. On-demand services are intended to provide assistance when and where a specific need arises.", "The article gives examples such as urgent cleaning, disinfection, additional staffing, transport coordination, and restoration work."] },
      { heading: "Preparing for changing needs", paragraphs: ["A response may involve restoring services, addressing hygiene concerns, or coordinating teams for a site-specific situation. The article emphasises that the right approach depends on the circumstances and the support required.", "Planning, trained teams, and clear coordination can help organisations prepare for disruptions and return operations to normal."] },
    ],
  },
  {
    slug: "monsoon-proofing-commercial-spaces",
    title: "Monsoon-Proofing Commercial Spaces: Why Deep Cleaning & Disinfection Matter More Than Ever",
    seoTitle: "Monsoon-Proofing Commercial Spaces",
    date: "2025-08-20",
    dateLabel: "20 August 2025",
    excerpt: "Seasonal rain can bring additional cleaning and maintenance demands to busy commercial spaces.",
    sections: [
      { paragraphs: ["Rainy weather can bring moisture, mud, and heavier dirt into commercial buildings. Damp areas and high foot traffic may require additional attention from cleaning and maintenance teams.", "The article recommends planning for high-touch surfaces, floors, washrooms, and other areas that see frequent use during the season."] },
      { heading: "A seasonal cleaning plan", paragraphs: ["Mechanised cleaning equipment and suitable disinfecting practices are described as tools for maintaining shared spaces. Site teams should select methods and products according to the facility, the surface, and applicable safety guidance.", "Regular inspections can help identify dampness or cleaning needs early and keep entrances and circulation areas in good condition."] },
    ],
  },
  {
    slug: "the-role-of-preventive-maintenance-in-avoiding-costly-downtime",
    title: "The Role of Preventive Maintenance in Avoiding Costly Downtime",
    date: "2025-08-11",
    dateLabel: "11 August 2025",
    excerpt: "Planned inspections and servicing can help teams identify equipment issues before a breakdown.",
    sections: [
      { paragraphs: ["Equipment failures can interrupt facility operations and affect the people who rely on them. Preventive maintenance is a planned approach to inspecting, servicing, and caring for assets before a failure occurs.", "A maintenance schedule helps teams track upcoming work and address signs of wear in a timely way, instead of relying only on emergency repairs."] },
      { heading: "Benefits of planned upkeep", paragraphs: ["Regular attention can support asset reliability, service continuity, energy performance, and workplace safety. The article notes that equipment such as HVAC systems, lifts, generators, and lighting may form part of a facility’s maintenance plan.", "The appropriate schedule depends on the asset, site conditions, operating requirements, and relevant safety or compliance obligations."] },
    ],
  },
];
