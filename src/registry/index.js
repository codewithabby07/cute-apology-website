import CuteApologyApp, { defaultTemplateData } from "../CuteApology.jsx";
import BirthdayWish from "../components/BirthdayWish.jsx";

/**
 * Reusable Template Registry
 * Central repository of all available personalized templates.
 * Aligned with CodeWithAbby Portfolio (names, banners, taglines).
 */

const registry = new Map();

// 1. Interactive Birthday Wish Website
registry.set("birthday-wish", {
  id: "birthday-wish",
  name: "Interactive Birthday Wish Website",
  tagline: "iOS lockscreen notification intro, Spotify-style 'Year Wrapped' stats, interactive candle blow-out, and personal letter.",
  thumbnailUrl: "/template-covers/birthday-wish.png",
  category: "Birthday & Celebrations",
  isActive: true,
  component: BirthdayWish,
  defaultData: {
    receiverName: "Priya",
    senderName: "Rahul",
    age: "20",
    birthdayDate: "28 September"
  },
  supportedFields: [
    { key: "receiverName", label: "Birthday Person's Name", placeholder: "e.g., Priya or Rahul", required: true },
    { key: "senderName", label: "Sender Name (From)", placeholder: "e.g., Someone Special", required: false },
    { key: "age", label: "Age / Number of Candles on Cake", placeholder: "e.g., 20 or 25", required: true },
    { key: "birthdayDate", label: "Birthday Date", placeholder: "e.g., 28 September", required: false }
  ]
});

// 2. The Sorry Bear
registry.set("the-sorry-bear", {
  id: "the-sorry-bear",
  name: "The Sorry Bear",
  tagline: "Interactive teddy bear apology microsite with playful animations.",
  thumbnailUrl: "/template-covers/the-sorry-bear.png",
  liveUrl: "https://the-sorry-bear-apology-website-temp.vercel.app",
  category: "Apology / Emotional",
  isActive: true,
  defaultData: {
    receiverName: "Priya",
    senderName: "Rahul",
    apologyMessage: "Thank you, is buddhu bhaalu ko maaf karne ke liye. Tum ho toh har baarish ke baad dhoop aati hai. Ab ek jhappi pakki?"
  },
  supportedFields: [
    { key: "receiverName", label: "Receiver's Name", placeholder: "e.g. Priya", required: true },
    { key: "senderName", label: "Sender's Name (Me)", placeholder: "e.g. Rahul", required: true },
    { key: "apologyMessage", label: "Finale Apology Letter", type: "textarea", placeholder: "Custom apology message...", required: false }
  ]
});

// 3. Birthday Premiere
registry.set("birthday-premiere", {
  id: "birthday-premiere",
  name: "Birthday Premiere",
  tagline: "The viral cinema premiere ticket & movie countdown celebration experience.",
  thumbnailUrl: "/template-covers/birthday-premiere.png",
  liveUrl: "https://birthday-premiere-website-template.vercel.app",
  category: "Birthday / Cinema",
  isActive: true,
  defaultData: {
    receiverName: "Aastha",
    senderName: "Rahul",
    starName: "Aastha",
    directorName: "Me",
    showTitle: "Saal Ka Sabse Bada Show",
    awardTitle: "Best Human of the Year",
    scriptMessage: "Har saal ye film thodi aur achhi ho jaati hai, aur iska poora credit lead actor ko jaata hai. Tumhari hansi is film ka background score hai, tumhare nakhre iska comedy track, aur tumhara dil iska climax."
  },
  supportedFields: [
    { key: "receiverName", label: "Recipient Name (Database)", placeholder: "e.g. Aastha", required: true },
    { key: "senderName", label: "Sender Name (Database)", placeholder: "e.g. Abbas", required: true },
    { key: "starName", label: "Starring / Birthday Star Name", placeholder: "e.g. Aastha or Priya", required: true },
    { key: "directorName", label: "Directed by / Sender Name", placeholder: "e.g. Abbas or Rahul", required: true },
    { key: "showTitle", label: "Show / Movie Title", placeholder: "e.g. Saal Ka Sabse Bada Show", required: false },
    { key: "awardTitle", label: "Award Trophy Title", placeholder: "e.g. Best Human of the Year", required: false },
    { key: "scriptMessage", label: "Director's Note Script", type: "textarea", placeholder: "Custom message from director...", required: false }
  ]
});

// 4. Cute Birthday Surprise
registry.set("cute-birthday", {
  id: "cute-birthday",
  name: "Cute Birthday Surprise",
  tagline: "Dreamy celebration microsite with confetti, cake-cutting ceremony, and photo carousel.",
  thumbnailUrl: "/template-covers/cute-birthday.png",
  liveUrl: "https://cute-birthday-website-template-cuti.vercel.app",
  category: "Birthday / Celebration",
  isActive: true,
  defaultData: {
    receiverName: "Simran",
    senderName: "Rahul",
    birthdayPersonName: "Simran",
    birthdayDate: "28 September",
    loveLetter: "Today marks another year of your incredible existence, and I couldn't be more grateful to celebrate it with you. You bring so much joy, laughter, and love into this world.",
    wishesCard1: "May all your dreams take flight this year! 🌟",
    wishesCard2: "Keep shining and spreading your beautiful smile! ✨",
    wishesCard3: "Forever cheering for you in everything you do! 💕"
  },
  supportedFields: [
    { key: "receiverName", label: "Recipient Name (Database)", placeholder: "e.g. Simran", required: true },
    { key: "senderName", label: "Sender Name (Database)", placeholder: "e.g. Rahul", required: false },
    { key: "birthdayPersonName", label: "Birthday Person Name", placeholder: "e.g. Simran", required: true },
    { key: "birthdayDate", label: "Birthday Date", placeholder: "e.g. 28 September", required: false },
    { key: "loveLetter", label: "Birthday Love Letter", type: "textarea", placeholder: "Your heartfelt letter...", required: false },
    { key: "wishesCard1", label: "Flip Card 1 Surprise Message", placeholder: "e.g. May all your dreams come true!", required: false },
    { key: "wishesCard2", label: "Flip Card 2 Surprise Message", placeholder: "e.g. Keep smiling always!", required: false },
    { key: "wishesCard3", label: "Flip Card 3 Surprise Message", placeholder: "e.g. Forever with you!", required: false }
  ]
});

// 5. Cute Website v2 (secret.exe)
registry.set("cute-website-v2", {
  id: "cute-website-v2",
  name: "Cute Website v2 (secret.exe)",
  tagline: "Retro secret.exe password-locked love note with sweet interactive surprises.",
  thumbnailUrl: "/template-covers/cute-website-v2.png",
  liveUrl: "https://cute-website-v2-love-website-templa.vercel.app",
  category: "Love / Romantic Vault",
  isActive: true,
  defaultData: {
    receiverName: "My Love",
    senderName: "Abby",
    secretPassword: "love",
    recipientGreeting: "Hi my favourite person,",
    loveLetterText: "I built this tiny little corner of the internet just for you. Press play on the song below — it's the one that always makes me think of you — and let it follow you around while you explore.",
    stickyNote1: "You are my favourite hello and my hardest goodbye.",
    stickyNote2: "Your smile fixes days you didn't even break.",
    stickyNote3: "I'd choose you. Every time. In every version of this.",
    stickyNote4: "Thank you for being exactly, wonderfully you.",
    stickyNote5: "P.S. the song is still playing. So is my heart."
  },
  supportedFields: [
    { key: "receiverName", label: "Recipient Name (Database)", placeholder: "e.g. My Love", required: true },
    { key: "senderName", label: "Sender Name (Database)", placeholder: "e.g. Abbas", required: false },
    { key: "secretPassword", label: "Secret Unlock Password", placeholder: "e.g. love", required: true },
    { key: "recipientGreeting", label: "Greeting Heading", placeholder: "e.g. Hi my favourite person,", required: false },
    { key: "loveLetterText", label: "Secret Vault Love Letter", type: "textarea", placeholder: "Love letter message...", required: false },
    { key: "stickyNote1", label: "Sticky Note 1", placeholder: "Message 1", required: false },
    { key: "stickyNote2", label: "Sticky Note 2", placeholder: "Message 2", required: false },
    { key: "stickyNote3", label: "Sticky Note 3", placeholder: "Message 3", required: false },
    { key: "stickyNote4", label: "Sticky Note 4", placeholder: "Message 4", required: false },
    { key: "stickyNote5", label: "Sticky Note 5", placeholder: "Message 5", required: false }
  ]
});

// 6. Cute Apology Website
registry.set("cute-apology", {
  id: "cute-apology",
  name: "Cute Apology Website",
  tagline: "The viral interactive cute apology website with sweet animations, romantic music, and heartfelt letters.",
  thumbnailUrl: "/template-covers/cute-apology.webp",
  category: "Romantic / Apology",
  isActive: true,
  component: CuteApologyApp,
  defaultData: defaultTemplateData,
  supportedFields: [
    { key: "receiverName", label: "Receiver's Name", placeholder: "e.g., Saibun or Priya", required: true },
    { key: "senderName", label: "Sender's Name", placeholder: "e.g., Gugu or Rahul", required: true }
  ]
});

/**
 * Retrieve a registered template by ID.
 */
export function getTemplate(id) {
  if (!id) return registry.get("birthday-wish");
  return registry.get(id) || registry.get("birthday-wish");
}

/**
 * Retrieve all registered templates as an array.
 */
export function getAllTemplates() {
  return Array.from(registry.values());
}
