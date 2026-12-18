const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { answer, entries } = require("../frontend/chat-knowledge.js");

test("chatbot covers published clinic information and individual services", () => {
  const cases = [
    ["Where are you located?", "opposite the SP station"],
    ["What are your opening hours?", "not listed"],
    ["How do I book an appointment?", "not a confirmed appointment"],
    ["What is your privacy policy?", "retention or deletion"],
    ["What is your mission?", "accessible, patient-centred"],
    ["What is your vision?", "trusted dental care provider"],
    ["What are your core values?", "Compassion"],
    ["What are your departments?", "Oral and Maxillofacial Surgery"],
    ["What services do you offer?", "periodontal treatment"],
    ["Do you offer teeth cleaning?", "scaling and polishing"],
    ["Do you offer veneers and whitening?", "teeth bleaching"],
    ["Do you offer clear aligners?", "Hawley"],
    ["Do you offer implants?", "zirconia crowns"],
    ["Do you offer CBCT scans?", "cephalometric X-rays"],
    ["Do you offer pulp capping?", "apicectomy"],
    ["Do you offer a sinus lift?", "salivary-gland"],
    ["Do you offer gingivectomy?", "curettage"],
    ["Who is Barnabee and when is he available?", "Monday, Tuesday, Wednesday and Friday"],
    ["Who is Dr. Ernest?", "Tuesday and Thursday"],
    ["Who is Vanessa?", "+250 781 900 171"],
    ["Who is Emelyne?", "Monday to Friday"],
    ["Who is Emima?", "Receptionist"],
    ["Who is Flavia?", "full time"],
    ["Who is Deborah?", "Saturday and Sunday"],
    ["Who is Aida?", "Janitor"],
    ["Who is Annet?", "Finance"],
    ["What are the prices?", "not published"],
    ["How much do dental implants cost?", "not published"],
    ["Who is the orthodontist?", "Dr. B. Barnabee"],
    ["Who is the dental surgeon?", "Dr. Ernest HAGENIMANA"],
    ["Who are the receptionists?", "Deborah Ineza"],
    ["Where can I find the services?", "The website lists"],
  ];
  for (const [question, expected] of cases) {
    assert.ok(answer(question).text.toLowerCase().includes(expected.toLowerCase()), `${question}: ${answer(question).text}`);
  }
});

test("chatbot handles multiple topics and detailed lists without inventing information", () => {
  assert.match(answer("What are your mission and vision?").text, /trusted dental care provider/);
  assert.match(answer("Where are you and what are your opening hours?").text, /opposite the SP station/);
  assert.match(answer("Where are you and what are your opening hours?").text, /not listed/);
  assert.match(answer("What are all services and details?").text, /gingivectomy/);
  assert.match(answer("What are all doctor schedules?").text, /Dr\. Umutesi Emelyne/);
  assert.match(answer("Who is Barnabee and Ernest?").text, /Dental Surgeon/);
  assert.match(answer("What is the weather?").text, /couldn’t find/);
  assert.match(answer("I have tooth pain").text, /can’t diagnose/);
  assert.match(answer("I am bleeding").text, /urgent medical help/);
});

test("chat links point to actual pages and anchors and knowledge loads on every page", () => {
  const root = path.resolve(__dirname, "../frontend");
  const files = ["index.html", "about.html", "services.html", "team.html", "contact.html"];
  for (const file of files) assert.match(fs.readFileSync(path.join(root, file), "utf8"), /chat-knowledge\.js/);
  for (const entry of entries) {
    const [file, anchor] = entry.link.href.split("#");
    const html = fs.readFileSync(path.join(root, file), "utf8");
    if (anchor) assert.ok(html.includes(`id="${anchor}"`), `${entry.id}: ${entry.link.href}`);
  }
});
