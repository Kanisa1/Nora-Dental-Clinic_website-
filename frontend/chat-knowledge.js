(function () {
  "use strict";

  const clinic = { href: "contact.html#contact-methods", label: "Contact the clinic" };
  const appointment = { href: "contact.html#request-visit", label: "Request an appointment" };
  const services = { href: "services.html#explore-services", label: "Explore services" };
  const departments = { href: "services.html#departments", label: "Explore departments" };
  const team = { href: "team.html#team-profiles", label: "Meet the team" };
  const about = { href: "about.html#about", label: "Read about Nora" };

  const entries = [
    { id: "contact", category: "contact", priority: 3, aliases: ["contact", "phone", "telephone", "call", "email", "reach", "human", "person", "speak to someone"], text: "Call Nora Dental Clinic on +250 798 287 919 or email norhadentalclinic@gmail.com.", link: clinic },
    { id: "location", category: "contact", priority: 4, aliases: ["location", "address", "directions", "where", "find", "zindiro", "gasabo", "kigali", "map", "sp station"], text: "Nora Dental Clinic is in Zindiro, Kigali, Gasabo, Rwanda, opposite the SP station. The contact page includes a map and a link to open directions.", link: clinic },
    { id: "hours", category: "contact", priority: 4, aliases: ["hours", "opening hours", "opening", "closing time", "open today", "open now", "open", "close", "weekend", "saturday", "sunday", "clinic availability", "availability"], text: "Clinic-wide opening hours are not listed on the website. Please call +250 798 287 919 to confirm availability. Individual team schedules are listed on the team page.", link: clinic },
    { id: "fees", category: "contact", priority: 5, aliases: ["price", "cost", "fee", "insurance", "payment", "pay", "how much", "afford", "partners"], text: "Prices, insurance partners and payment options are not published on the website. Please contact the clinic for current information.", link: clinic },
    { id: "appointment", category: "appointment", priority: 4, aliases: ["appointment", "book", "booking", "request a visit", "schedule", "cancel", "reschedule", "change my visit"], text: "Use the appointment form to choose a department or service, enter your name and an email or phone number, select a preferred date and time, and optionally choose a doctor. The clinic reviews requests and contacts you to discuss availability; a request is not a confirmed appointment. To change an existing visit, call +250 798 287 919. If online requests are unavailable, call or email the clinic.", link: appointment },
    { id: "appointment-fields", category: "appointment", priority: 5, aliases: ["form fields", "information do i need", "what do i need", "preferred doctor", "no preference", "additional note", "scheduling details"], text: "The form asks for your name, a phone number or email, a preferred department or service, a preferred date and time, and privacy acknowledgement. Choosing a doctor and adding a short scheduling note (up to 300 characters) are optional. Do not include symptoms, diagnoses or medical history.", link: appointment },
    { id: "privacy", category: "appointment", priority: 5, aliases: ["privacy", "data", "personal information", "retention", "delete", "deletion", "consent", "acknowledgement", "acknowledgment"], text: "The clinic uses your name, contact details and scheduling preferences to respond to your appointment request. Do not include medical information. To ask about access, retention or deletion, email norhadentalclinic@gmail.com. The chatbot does not send or store chat messages.", link: { href: "contact.html#request-privacy-notice", label: "Read the privacy notice" } },
    { id: "about", category: "about", priority: 3, aliases: ["about", "who are you", "who we are", "about nora", "about the clinic", "clinic name", "name of the clinic", "nora dental clinic", "nora", "family", "families", "children", "approach", "patient centred"], text: "Nora Dental Clinic is in Kigali, Gasabo, Rwanda. It serves individuals and families through professional dental care and guidance, aiming to make visits welcoming, respectful and patient-centred. The clinic wants patients to feel listened to, informed and comfortable.", link: { href: "about.html#who-we-are", label: "Read about our approach" } },
    { id: "mission", category: "about", priority: 5, aliases: ["mission", "purpose", "goal"], text: "Our mission is to provide accessible, patient-centred dental care through professional service, compassion and a commitment to improving oral health and well-being.", link: { href: "about.html#mission-vision", label: "Read our mission and vision" } },
    { id: "vision", category: "about", priority: 5, aliases: ["vision", "future"], text: "Our vision is to become a trusted dental care provider recognised for quality service, patient satisfaction and a positive contribution to community oral health.", link: { href: "about.html#mission-vision", label: "Read our mission and vision" } },
    { id: "values", category: "about", priority: 5, aliases: ["value", "core values", "compassion", "professionalism", "integrity", "quality", "kindness", "respect", "honesty", "transparency"], text: "Our core values are compassion (kindness, dignity and respect); professionalism (responsible practice, quality service and continuous improvement); patient-centred care (listening to patients’ needs and concerns); integrity (honesty, transparency and clear communication); and commitment to quality (high standards in care and services).", link: { href: "about.html#core-values", label: "Read our core values" } },
    { id: "commitment", category: "about", priority: 4, aliases: ["commitment", "comfort", "welcoming", "why choose", "why nora", "what makes", "trust"], text: "The clinic is committed to patient-centred care, professional dental services, a welcoming environment, clear communication and guidance, and attention to oral health and comfort. It encourages regular check-ups, preventive oral care and informed decisions.", link: { href: "about.html#commitment", label: "Read our commitment" } },
    { id: "health", category: "about", priority: 3, aliases: ["oral health", "dental health", "wellbeing", "well being", "healthy smile", "preventive oral care", "check up"], text: "The website encourages regular dental visits, good oral hygiene habits and preventive oral care to support a healthy smile and overall well-being. For personal advice, please speak to the clinic.", link: { href: "index.html#health", label: "Read about oral health" } },
    { id: "navigation", category: "website", priority: 3, aliases: ["website", "pages", "navigation", "home page", "homepage", "where can i find", "what can you answer"], text: "The website has Home, About, Services, Our Team and Contact pages. I can help with departments, service examples, doctors and staff, schedules, clinic contact details, appointments and the clinic’s mission and values.", link: { href: "index.html#home", label: "Visit the homepage" } },
    { id: "photos", category: "website", priority: 3, aliases: ["photo", "picture", "gallery", "look inside", "clinic images", "team photos"], text: "The homepage gallery shows the clinic waiting area and reception. The team page also has group photos and individual team profiles.", link: { href: "team.html#team", label: "View team photos" } },
    { id: "departments", category: "departments", priority: 4, aliases: ["department", "departments", "specialties", "specialities"], text: "The five departments are General Dentistry; Oral and Maxillofacial Surgery; Orthodontic Dentistry; Prosthodontics; and Restorative and Cosmetic Dentistry.", link: departments },
    { id: "services", category: "services", priority: 3, aliases: ["service", "services", "treatment list", "what do you offer", "what do you provide"], text: "The website lists consultations; general dentistry; restorative and cosmetic dentistry; root canal and pulp treatment; orthodontics; prosthodontics and implants; dental imaging; periodontal treatment; and oral and maxillofacial surgery. Ask about a specific service for its examples.", link: services },
    { id: "consultations", category: "services", priority: 6, aliases: ["consultation", "general practitioner", "specialist consultation", "hygienist", "follow up", "followup"], text: "Consultations include general practitioner, specialist, dental and hygienist consultations, plus follow-up visits.", link: { href: "services.html#consultations", label: "Read about consultations" } },
    { id: "general-dentistry", category: "services", priority: 6, aliases: ["general dentistry", "general dental", "general dentist", "examination", "extraction", "tooth removal", "retained root", "scaling", "polishing", "cleaning", "teeth cleaning", "professional teeth cleaning", "fluoride", "pediatric", "paediatric"], text: "General Dentistry includes dental examinations and preventive care; simple, complicated and pediatric tooth extractions; retained-root removal; scaling and polishing; and fluoride application.", link: { href: "services.html#general-dentistry", label: "Read about General Dentistry" } },
    { id: "restorative", category: "services", priority: 6, aliases: ["restorative", "cosmetic", "filling", "composite", "glass ionomer", "temporary filling", "crown", "bridge", "veneer", "bleaching", "whitening", "desensitisation", "desensitization"], text: "Restorative and Cosmetic Dentistry includes composite and glass-ionomer fillings; temporary fillings; crowns and bridges; veneers; teeth bleaching; and tooth desensitisation.", link: { href: "services.html#restorative-cosmetic", label: "Read about restorative and cosmetic dentistry" } },
    { id: "root-canal", category: "services", priority: 6, aliases: ["root canal", "pulp", "pulpotomy", "pulp capping", "apicectomy"], text: "Root Canal and Pulp Treatment includes pulpotomy, pulp capping, root canal treatment for single or multiple canals, and apicectomy.", link: { href: "services.html#root-canal-pulp", label: "Read about root canal and pulp treatment" } },
    { id: "orthodontics", category: "services", priority: 6, aliases: ["orthodontic", "orthodontist", "brace", "clear aligner", "aligner", "retainer", "hawley", "vacuum formed", "ceramic", "lingual", "fixed appliance"], text: "Orthodontic Dentistry includes orthodontic visits and adjustments; fixed appliances; ceramic and lingual braces; clear aligners; and fixed, Hawley and vacuum-formed retainers.", link: { href: "services.html#orthodontics", label: "Read about orthodontics" } },
    { id: "prosthodontics", category: "services", priority: 6, aliases: ["prosthodontic", "denture", "partial denture", "zirconia", "implant", "dental implant"], text: "Prosthodontics and Implants includes removable partial dentures, zirconia crowns and dental implants.", link: { href: "services.html#prosthodontics-implants", label: "Read about prosthodontics and implants" } },
    { id: "imaging", category: "services", priority: 6, aliases: ["imaging", "x ray", "xray", "radiography", "panoramic", "opg", "cbct", "cephalometric", "scan"], text: "Dental Imaging includes intraoral X-rays, panoramic dental radiography (OPG), CBCT scans and cephalometric X-rays.", link: { href: "services.html#dental-imaging", label: "Read about dental imaging" } },
    { id: "periodontal", category: "services", priority: 6, aliases: ["periodontal", "gum surgery", "gum treatment", "periodontal pocket", "curettage", "gingivectomy", "gingivoplasty"], text: "Periodontal Treatment includes gum surgery, periodontal-pocket curettage, gingivectomy and gingivoplasty.", link: { href: "services.html#periodontal-treatment", label: "Read about periodontal treatment" } },
    { id: "oral-surgery", category: "services", priority: 6, aliases: ["oral surgery", "maxillofacial", "facial fracture", "jaw fracture", "jaw reconstruction", "sinus lift", "cyst", "tmj", "temporomandibular", "salivary gland"], text: "Oral and Maxillofacial Surgery includes facial and jaw fracture treatment; jaw reconstruction; sinus lift; cyst removal; temporomandibular joint (TMJ) surgery; and salivary-gland procedures.", link: { href: "services.html#oral-maxillofacial-surgery", label: "Read about oral and maxillofacial surgery" } },
    { id: "doctors", category: "team", priority: 4, aliases: ["doctor", "dentist", "dental team", "clinical team", "doctor availability", "doctor schedule"], text: "The listed dental professionals are Dr. B. Barnabee (Specialist Orthodontist and Dento-Facial Orthopaedist), Dr. Ernest HAGENIMANA (Dental Surgeon), Dr. Uwiringirwa Bwiza Vanessa (Dentist) and Dr. Umutesi Emelyne (Dentist).", link: team },
    { id: "team", category: "team", priority: 3, aliases: ["team", "staff", "receptionist", "employee", "who works", "team members", "team availability", "staff availability", "team schedule", "staff schedule"], text: "The team includes Dr. B. Barnabee, Dr. Ernest HAGENIMANA, Dr. Uwiringirwa Bwiza Vanessa, Dr. Umutesi Emelyne, BATAMURIZA Emima (Receptionist), MURUNGI Flavia (Assistant), Deborah Ineza (Receptionist), UWAMAHORO Aida (Janitor staff) and Annet Muzayire (Finance).", link: team },
    { id: "barnabee", category: "team", priority: 8, aliases: ["barnabee", "b barnabee"], text: "Dr. B. Barnabee is a Specialist Orthodontist and Dento-Facial Orthopaedist. Availability: Monday, Tuesday, Wednesday and Friday at Nora Dental Clinic. Contact: +250 788 200 575. Qualifications: Dental Degree, University of Rwanda (2018); Postgraduate Certificate in Dentistry, University of Bolton (UK); Master of Clinical Dentistry (Dento-Facial Orthodontics), University of Greater Manchester (UK).", link: { href: "team.html#dr-barnabee-name", label: "View Dr. B. Barnabee" } },
    { id: "ernest", category: "team", priority: 8, aliases: ["ernest", "hagenimana"], text: "Dr. Ernest HAGENIMANA is a Dental Surgeon. Availability: Tuesday and Thursday, 8:00–17:00. Contact: +250 786 485 028.", link: { href: "team.html#ernest-name", label: "View Dr. Ernest HAGENIMANA" } },
    { id: "vanessa", category: "team", priority: 8, aliases: ["vanessa", "uwiringirwa", "bwiza"], text: "Dr. Uwiringirwa Bwiza Vanessa is a Dentist. Availability: Monday, Tuesday, Wednesday, Friday and Sunday, 8:00–17:00. Contact: +250 781 900 171.", link: { href: "team.html#vanessa-name", label: "View Dr. Uwiringirwa Bwiza Vanessa" } },
    { id: "emelyne", category: "team", priority: 8, aliases: ["emelyne", "umutesi"], text: "Dr. Umutesi Emelyne is a Dentist. Availability: Monday to Friday. Contact: +250 783 097 543.", link: { href: "team.html#Emelyne-name", label: "View Dr. Umutesi Emelyne" } },
    { id: "emima", category: "team", priority: 8, aliases: ["emima", "batamuriza"], text: "BATAMURIZA Emima is a Receptionist. Availability: Monday to Friday. Contact: 0788 944 071.", link: { href: "team.html#emima-name", label: "View BATAMURIZA Emima" } },
    { id: "flavia", category: "team", priority: 8, aliases: ["flavia", "murungi"], text: "MURUNGI Flavia is an Assistant. Availability: full time. Contact: 0789 510 310.", link: { href: "team.html#flavia-name", label: "View MURUNGI Flavia" } },
    { id: "deborah", category: "team", priority: 8, aliases: ["deborah", "ineza"], text: "Deborah Ineza is a Receptionist. Availability: Tuesday, Thursday, Friday, Saturday and Sunday. Contact: 0785840308.", link: { href: "team.html#Deborah-name", label: "View Deborah Ineza" } },
    { id: "aida", category: "team", priority: 8, aliases: ["aida", "uwamahoro"], text: "UWAMAHORO Aida is on the janitor staff. Availability: Monday to Friday. Contact: 0784 603 2708.", link: { href: "team.html#Aida-name", label: "View UWAMAHORO Aida" } },
    { id: "annet", category: "team", priority: 8, aliases: ["annet", "muzayire", "finance"], text: "Annet Muzayire works in Finance. Availability: Monday to Friday. Contact: 0785 205 25151.", link: { href: "team.html#Annet-name", label: "View Annet Muzayire" } },
  ];

  function normalize(value) {
    return value.toLowerCase().normalize("NFKD").replace(/\p{Diacritic}/gu, "").replace(/[^a-z0-9]+/g, " ").trim();
  }

  function phraseMatches(text, phrase) {
    const words = normalize(phrase).split(" ");
    const pattern = words.map((word, index) => index === words.length - 1 ? `${word}(?:s|es)?` : word).join(" ");
    return new RegExp(`(?:^| )${pattern}(?: |$)`).test(text);
  }

  function answer(question) {
    const text = normalize(question);
    if (/\b(emergency|urgent|bleeding|swelling|severe|trouble breathing|chest pain)\b/.test(text)) {
      return { text: "I can’t assess emergencies. If you need urgent medical help, contact local emergency services or go to the nearest emergency department. For clinic enquiries, call +250 798 287 919.", links: [{ href: "tel:+250798287919", label: "Call the clinic" }] };
    }
    if (/\b(symptom|diagnos|diagnose|diagnosis|pain|hurt|medicine|medication|prescri|prescription|infection|toothache|ache|pregnan|pregnancy|medical history)\b/.test(text)
      || /\b(my|i have|i am|i feel|should i|can i take|how to treat|treatment for)\b/.test(text) && /\b(tooth|teeth|gum|pain|ache|sick|swollen|bleed|medicine|medication|treatment|pregnan|pregnancy)\b/.test(text)) {
      return { text: "I can share general clinic information, but I can’t diagnose symptoms or recommend treatment. Please contact the clinic for advice from a qualified professional; don’t share medical details here.", links: [{ href: "tel:+250798287919", label: "Speak to the clinic" }] };
    }
    if (/\b(hello|hi|hey|muraho|good morning|good afternoon)\b/.test(text) && text.split(" ").length <= 3) {
      return { text: "Hello! I can help with appointments, services, doctors, clinic details and the website’s mission and values. What would you like to know?", links: [] };
    }
    if (!text) return { text: "Please type a question, or choose a suggested topic.", links: [] };

    if (/\b(price|prices|cost|costs|fee|fees|insurance|payment|pay|how much|afford)\b/.test(text)) {
      const entry = entries.find((item) => item.id === "fees");
      return { text: entry.text, links: [entry.link] };
    }
    if (/\b(who|which doctor|name|do you have|is there)\b/.test(text)) {
      const role = /\b(orthodontist|orthodontic specialist)\b/.test(text) ? "barnabee"
        : /\b(dental surgeon|surgeon)\b/.test(text) ? "ernest"
        : /\b(assistant)\b/.test(text) ? "flavia"
        : /\b(finance)\b/.test(text) ? "annet"
        : /\b(janitor)\b/.test(text) ? "aida" : null;
      if (role) {
        const entry = entries.find((item) => item.id === role);
        return { text: entry.text, links: [entry.link] };
      }
      if (/\b(receptionist|receptionists)\b/.test(text)) {
        const staff = entries.filter((entry) => ["emima", "deborah"].includes(entry.id));
        return { text: staff.map((entry) => entry.text).join("\n\n"), links: staff.map((entry) => entry.link) };
      }
    }

    const matches = entries.map((entry) => {
      const hit = entry.aliases.filter((alias) => phraseMatches(text, alias)).sort((a, b) => b.length - a.length)[0];
      return hit ? { entry, score: entry.priority * 10 + hit.length } : null;
    }).filter(Boolean).filter((match) => {
      const hasTopic = /\b(service|services|department|departments|doctor|doctors|team|mission|vision|values|photos|appointment|privacy)\b/.test(text);
      if (hasTopic && /\b(where|find)\b/.test(text)) {
        if (match.entry.id === "navigation") return false;
        if (match.entry.id === "location" && !/\b(location|address|zindiro|gasabo|kigali|map|sp station)\b/.test(text)) return false;
      }
      return true;
    }).sort((a, b) => b.score - a.score);

    if (!matches.length) {
      return { text: "I couldn’t find that information on the website. I can help with appointments, services, doctors, team schedules, clinic details, and the clinic’s mission and values. For anything else, please contact the clinic.", links: [clinic] };
    }

    if (matches[0].entry.id === "hours" && /\b(doctor|doctors|dentist|dentists|team|staff)\b/.test(text)) {
      const named = matches.find((match) => match.entry.category === "team" && match.entry.priority >= 8);
      const group = matches.find((match) => match.entry.id === "doctors" || match.entry.id === "team");
      if (named || group) matches.unshift(named || group);
    }

    const selected = [matches[0].entry];
    if (/\b(and|or)\b/.test(text) || /\b(all|everything)\b/.test(text)) {
      for (const match of matches.slice(1)) {
        if (selected.length >= 3) break;
        if (selected.some((entry) => entry.id === match.entry.id)) continue;
        if (match.score >= 40 && (match.entry.category !== selected[0].category || match.entry.priority >= 4 && (selected[0].priority < 8 || match.entry.priority >= 8))) selected.push(match.entry);
      }
    }
    if (selected[0].id === "services" && /\b(all|everything|details|examples)\b/.test(text)) {
      const detailed = entries.filter((entry) => entry.category === "services" && entry.id !== "services");
      return { text: detailed.map((entry) => entry.text).join("\n\n"), links: [services] };
    }
    if (["team", "doctors"].includes(selected[0].id) && /\b(all|everyone|details|schedules|availability)\b/.test(text)) {
      const detailed = entries.filter((entry) => entry.category === "team" && entry.priority >= 8 && (selected[0].id === "team" || ["barnabee", "ernest", "vanessa", "emelyne"].includes(entry.id)));
      return { text: detailed.map((entry) => entry.text).join("\n\n"), links: [team] };
    }
    return { text: selected.map((entry) => entry.text).join("\n\n"), links: selected.map((entry) => entry.link) };
  }

  const knowledge = { answer, entries };
  if (typeof module !== "undefined" && module.exports) module.exports = knowledge;
  else globalThis.NoraChatKnowledge = knowledge;
})();
