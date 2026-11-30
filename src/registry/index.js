import CuteApologyApp, { defaultTemplateData } from "../CuteApology.jsx";
import BirthdayWish from "../components/BirthdayWish.jsx";
import { templateThumbnails } from "../templateThumbnails.js";

/**
 * Reusable Template Registry
 * Central repository of all available personalized templates.
 * Aligned with CodeWithAbby Portfolio (names, banners, taglines, and order form customization fields).
 */

const registry = new Map();

// 1. Interactive Birthday Wish Website
registry.set("birthday-wish", {
  id: "birthday-wish",
  name: "Interactive Birthday Wish Website",
  tagline: "iOS lockscreen notification intro, Spotify-style 'Year Wrapped' stats, interactive candle blow-out, and personal letter.",
  thumbnailUrl: templateThumbnails["birthday-wish"] || "/template-covers/birthday-wish.png",
  category: "Birthday & Celebrations",
  isActive: true,
  component: BirthdayWish,
  defaultData: {
    receiverName: "Priya",
    senderName: "Someone Special",
    age: "20",
    birthdayDate: "28 September",
    mainCharacterDays: "no breaks. no notes.",
    topMood: "runner-up: hungry",
    birthdayLetter: `To my sweetest Priya,

Happiest birthday, my little sunshine! ♡

So, it's your day again, and I hope you know how special this day is, not just because it's your birthday, but because the world got someone as beautiful-hearted as you on this day.

Another year, another chapter of your life, another collection of memories waiting to be made. I wish I could wrap all the happiness, love and little miracles of this world into one gift and give it to you.

May this new chapter be gentle with you. May it bring you peaceful mornings, unexpected reasons to smile, beautiful friendships and dreams that slowly turn into reality.

I hope you laugh a little louder, smile a little brighter, believe in yourself a little more and find happiness even in the smallest things.

Today, I just want you to feel loved, appreciated and celebrated because someone as precious as you deserves nothing less. 🤍`,
    photo: ""
  },
  supportedFields: [
    { key: "receiverName", label: "Birthday Person's Name", placeholder: "e.g., Priya or Rahul", required: true },
    { key: "senderName", label: "Sender Name (From)", placeholder: "e.g., Someone Special", required: false },
    { key: "age", label: "Age / Number of Candles on Cake", placeholder: "e.g., 20 or 25", required: true },
    { key: "birthdayDate", label: "Birthday Date", placeholder: "e.g., 28 September", required: false },
    { key: "mainCharacterDays", label: "Wrapped Stat: 'Days you were the main character' Note", placeholder: "e.g., no breaks. no notes.", required: false },
    { key: "topMood", label: "Wrapped Stat: 'Top mood this year' Note", placeholder: "e.g., runner-up: hungry", required: false },
    { key: "birthdayLetter", label: "Heartfelt Birthday Letter", type: "textarea", placeholder: "Write your heartfelt birthday letter here...", required: false },
    { key: "photo", label: "Birthday Star's Photo", type: "image", placeholder: "Upload birthday star's photo", required: false }
  ]
});

// 2. The Sorry Bear
registry.set("the-sorry-bear", {
  id: "the-sorry-bear",
  name: "The Sorry Bear",
  tagline: "Interactive teddy bear apology microsite with playful animations.",
  thumbnailUrl: templateThumbnails["the-sorry-bear"] || "/template-covers/the-sorry-bear.png",
  liveUrl: "https://the-sorry-bear-apology-website-temp.vercel.app",
  category: "Apology / Emotional",
  isActive: true,
  defaultData: {
    receiverName: "Priya",
    senderName: "Rahul",
    apologyMessage: "Thank you, is buddhu bhaalu ko maaf karne ke liye. Tum ho toh har baarish ke baad dhoop aati hai. Ab ek jhappi pakki? 🐻",
    reconciliationNote: "Ab ek jhappi pakki? 🐻",
    photo: ""
  },
  supportedFields: [
    { key: "receiverName", label: "Receiver's Name", placeholder: "e.g. Priya", required: true },
    { key: "senderName", label: "Sender's Name (Me)", placeholder: "e.g. Rahul", required: true },
    { key: "apologyMessage", label: "Finale Apology Letter", type: "textarea", placeholder: "Custom apology message...", required: false },
    { key: "reconciliationNote", label: "Reconciliation Note / P.S.", placeholder: "e.g., Ab ek jhappi pakki?", required: false },
    { key: "photo", label: "Memory Photo", type: "image", placeholder: "Upload cute memory photo", required: false }
  ]
});

// 3. Birthday Premiere
registry.set("birthday-premiere", {
  id: "birthday-premiere",
  name: "Birthday Premiere",
  tagline: "The viral cinema premiere ticket & movie countdown celebration experience.",
  thumbnailUrl: templateThumbnails["birthday-premiere"] || "/template-covers/birthday-premiere.png",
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
    premiereDate: "28 September",
    scriptMessage: "Har saal ye film thodi aur achhi ho jaati hai, aur iska poora credit lead actor ko jaata hai. Tumhari hansi is film ka background score hai, tumhare nakhre iska comedy track, aur tumhara dil iska climax.",
    photo: ""
  },
  supportedFields: [
    { key: "receiverName", label: "Recipient Name (Database)", placeholder: "e.g. Aastha", required: true },
    { key: "senderName", label: "Sender Name (Database)", placeholder: "e.g. Abbas", required: true },
    { key: "starName", label: "Starring / Birthday Star Name", placeholder: "e.g. Aastha or Priya", required: true },
    { key: "directorName", label: "Directed by / Sender Name", placeholder: "e.g. Abbas or Rahul", required: true },
    { key: "showTitle", label: "Show / Movie Title", placeholder: "e.g. Saal Ka Sabse Bada Show", required: false },
    { key: "awardTitle", label: "Award Trophy Title", placeholder: "e.g. Best Human of the Year", required: false },
    { key: "premiereDate", label: "Premiere / Birthday Date", placeholder: "e.g. 28 September", required: false },
    { key: "scriptMessage", label: "Director's Note Script", type: "textarea", placeholder: "Custom message from director...", required: false },
    { key: "photo", label: "Movie Premiere Poster Photo", type: "image", placeholder: "Upload star poster photo", required: false }
  ]
});

// 4. Cute Birthday Surprise
registry.set("cute-birthday", {
  id: "cute-birthday",
  name: "Cute Birthday Surprise",
  tagline: "Dreamy celebration microsite with confetti, cake-cutting ceremony, and photo carousel.",
  thumbnailUrl: templateThumbnails["cute-birthday"] || "/template-covers/cute-birthday.png",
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
    wishesCard3: "Forever cheering for you in everything you do! 💕",
    photo: ""
  },
  supportedFields: [
    { key: "receiverName", label: "Recipient Name (Database)", placeholder: "e.g. Simran", required: true },
    { key: "senderName", label: "Sender Name (Database)", placeholder: "e.g. Rahul", required: false },
    { key: "birthdayPersonName", label: "Birthday Person Name", placeholder: "e.g. Simran", required: true },
    { key: "birthdayDate", label: "Birthday Date", placeholder: "e.g. 28 September", required: false },
    { key: "loveLetter", label: "Birthday Love Letter", type: "textarea", placeholder: "Your heartfelt letter...", required: false },
    { key: "wishesCard1", label: "Flip Card 1 Surprise Message", placeholder: "e.g. May all your dreams come true!", required: false },
    { key: "wishesCard2", label: "Flip Card 2 Surprise Message", placeholder: "e.g. Keep smiling always!", required: false },
    { key: "wishesCard3", label: "Flip Card 3 Surprise Message", placeholder: "e.g. Forever with you!", required: false },
    { key: "photo", label: "Birthday Person's Photo", type: "image", placeholder: "Upload birthday photo", required: false }
  ]
});

// 5. Cute Website v2 (secret.exe)
registry.set("cute-website-v2", {
  id: "cute-website-v2",
  name: "Cute Website v2 (secret.exe)",
  tagline: "Retro secret.exe password-locked love note with sweet interactive surprises.",
  thumbnailUrl: templateThumbnails["cute-website-v2"] || "/template-covers/cute-website-v2.png",
  liveUrl: "https://cute-website-v2-love-website-templa.vercel.app",
  category: "Love / Romantic Vault",
  isActive: true,
  defaultData: {
    receiverName: "My Love",
    senderName: "Abby",
    secretPassword: "love",
    passwordHint: "What I feel for you",
    recipientGreeting: "Hi my favourite person,",
    loveLetterText: "I built this tiny little corner of the internet just for you. Press play on the song below — it's the one that always makes me think of you — and let it follow you around while you explore.",
    stickyNote1: "You are my favourite hello and my hardest goodbye.",
    stickyNote2: "Your smile fixes days you didn't even break.",
    stickyNote3: "I'd choose you. Every time. In every version of this.",
    stickyNote4: "Thank you for being exactly, wonderfully you.",
    stickyNote5: "P.S. the song is still playing. So is my heart.",
    photo: ""
  },
  supportedFields: [
    { key: "receiverName", label: "Recipient Name (Database)", placeholder: "e.g. My Love", required: true },
    { key: "senderName", label: "Sender Name (Database)", placeholder: "e.g. Abbas", required: false },
    { key: "secretPassword", label: "Secret Unlock Password", placeholder: "e.g. love", required: true },
    { key: "passwordHint", label: "Password Hint", placeholder: "e.g. What I feel for you", required: false },
    { key: "recipientGreeting", label: "Greeting Heading", placeholder: "e.g. Hi my favourite person,", required: false },
    { key: "loveLetterText", label: "Secret Vault Love Letter", type: "textarea", placeholder: "Love letter message...", required: false },
    { key: "stickyNote1", label: "Sticky Note 1", placeholder: "Message 1", required: false },
    { key: "stickyNote2", label: "Sticky Note 2", placeholder: "Message 2", required: false },
    { key: "stickyNote3", label: "Sticky Note 3", placeholder: "Message 3", required: false },
    { key: "stickyNote4", label: "Sticky Note 4", placeholder: "Message 4", required: false },
    { key: "stickyNote5", label: "Sticky Note 5", placeholder: "Message 5", required: false },
    { key: "photo", label: "Vault Surprise Photo", type: "image", placeholder: "Upload sweet memory photo", required: false }
  ]
});

// 6. Cute Apology Website
registry.set("cute-apology", {
  id: "cute-apology",
  name: "Cute Apology Website",
  tagline: "The viral interactive cute apology website with sweet animations, romantic music, and heartfelt letters.",
  thumbnailUrl: templateThumbnails["cute-apology"] || "/template-covers/cute-apology.png",
  category: "Romantic / Apology",
  isActive: true,
  component: CuteApologyApp,
  defaultData: {
    receiverName: "Saibun",
    senderName: "Gugu",
    coverDescription: "I know I upset you, and a sorry over text felt too small. So I made you this tiny website instead, to steal at least one smile from you 🤍",
    letterGreeting: "To my Saibun,",
    letterBody: "I hate it when we fight, and I hate it more when it's my fault. You matter more to me than being right ever will. I'm sorry, truly. 🤍",
    thankYouBody: "If you smiled even once while going through this, it was all worth it. Now come here, I owe you a hug. 🤍",
    photo: "",
    photo2: "",
    photo3: ""
  },
  supportedFields: [
    { key: "receiverName", label: "Receiver's Name", placeholder: "e.g., Saibun or Priya", required: true },
    { key: "senderName", label: "Sender's Name", placeholder: "e.g., Gugu or Rahul", required: true },
    { key: "coverDescription", label: "Intro Screen Note", type: "textarea", placeholder: "Intro description note...", required: false },
    { key: "letterGreeting", label: "Letter Greeting", placeholder: "e.g. To my Saibun,", required: false },
    { key: "letterBody", label: "Heartfelt Apology Letter", type: "textarea", placeholder: "Write your heartfelt apology letter...", required: false },
    { key: "thankYouBody", label: "Finale Hug Note", type: "textarea", placeholder: "Final message on the thank you page...", required: false },
    { key: "photo", label: "Memory Photo 1", type: "image", placeholder: "Upload photo 1", required: false },
    { key: "photo2", label: "Memory Photo 2 (Optional)", type: "image", placeholder: "Upload photo 2", required: false },
    { key: "photo3", label: "Memory Photo 3 (Optional)", type: "image", placeholder: "Upload photo 3", required: false }
  ]
});

// 7. 3D Birthday Scrapbook & Album
registry.set("birthday-scrapbook", {
  id: "birthday-scrapbook",
  name: "3D Birthday Scrapbook & Album",
  tagline: "Cinematic curtain reveal, floating memory cards, interactive 3D sketchbook album, and iMessage finale.",
  thumbnailUrl: templateThumbnails["birthday-scrapbook"] || "/template-covers/birthday-scrapbook.png",
  liveUrl: "https://happy-birthday-template-alpha.vercel.app",
  category: "Birthday & Celebrations",
  isActive: true,
  defaultData: {
    receiverName: "Sweety",
    senderName: "Abby",
    age: "22",
    finaleMessage: "Happppyeee birthday Sweety ❤️\nik last bday pr ek problem hogyi thi isliye ye wala bilkul special banana chahta hu,\ni hope ye dekh ke apke chotu se face pe ek badi si smile to aai hogi,\nnahi bhi aai to kal 11 baje se or surprises milna start ho jayengeee,\nAfterall m hito hu jiski responsibility h wo smile maintain krna 😭\nHappppyeee birthday Sweety 🫂",
    card1Caption: "Cutie 🥹",
    card2Caption: "Baddie 😎",
    card3Caption: "Pretty ✨",
    card4Caption: "My Love 🤍",
    card5Caption: "Sunshine ☀️",
    card6Caption: "Angel 🪽",
    card7Caption: "Beautiful 🌸",
    card8Caption: "Dream Girl 💫",
    card9Caption: "Queen 👑",
    card10Caption: "Always You 🫶",
    photo1: "",
    photo2: "",
    photo3: "",
    photo4: "",
    photo5: "",
    photo6: "",
    photo7: "",
    photo8: "",
    photo9: "",
    photo10: "",
    photo11: "",
    photo12: "",
    photo13: "",
    photo14: ""
  },
  supportedFields: [
    { key: "receiverName", label: "Birthday Person's Name", placeholder: "e.g., Sweety or Priya", required: true },
    { key: "senderName", label: "Sender Name (From)", placeholder: "e.g., Abby or Rahul", required: false },
    { key: "age", label: "Age Turning (Curtain Counter)", placeholder: "e.g., 22", required: false },
    { key: "finaleMessage", label: "iMessage Finale Chat Lines (One bubble per line)", type: "textarea", placeholder: "Write your finale chat messages (each line = 1 bubble)...", required: false },
    { key: "card1Caption", label: "Floating Card 1 Caption", placeholder: "Cutie 🥹", required: false },
    { key: "card2Caption", label: "Floating Card 2 Caption", placeholder: "Baddie 😎", required: false },
    { key: "card3Caption", label: "Floating Card 3 Caption", placeholder: "Pretty ✨", required: false },
    { key: "card4Caption", label: "Floating Card 4 Caption", placeholder: "My Love 🤍", required: false },
    { key: "card5Caption", label: "Floating Card 5 Caption", placeholder: "Sunshine ☀️", required: false },
    { key: "card6Caption", label: "Floating Card 6 Caption", placeholder: "Angel 🪽", required: false },
    { key: "card7Caption", label: "Floating Card 7 Caption", placeholder: "Beautiful 🌸", required: false },
    { key: "card8Caption", label: "Floating Card 8 Caption", placeholder: "Dream Girl 💫", required: false },
    { key: "card9Caption", label: "Floating Card 9 Caption", placeholder: "Queen 👑", required: false },
    { key: "card10Caption", label: "Floating Card 10 Caption", placeholder: "Always You 🫶", required: false },
    { key: "photo1", label: "Photo 1 (Main Hero & VIP Card)", type: "image", placeholder: "Upload Photo 1", required: false },
    { key: "photo2", label: "Photo 2 (Curtain & Gallery)", type: "image", placeholder: "Upload Photo 2", required: false },
    { key: "photo3", label: "Photo 3 (Card 1 & Scrapbook)", type: "image", placeholder: "Upload Photo 3", required: false },
    { key: "photo4", label: "Photo 4 (Card 2 & Finale Avatar)", type: "image", placeholder: "Upload Photo 4", required: false },
    { key: "photo5", label: "Photo 5 (Card 3 & Scrapbook)", type: "image", placeholder: "Upload Photo 5", required: false },
    { key: "photo6", label: "Photo 6 (Card 4 & Scrapbook)", type: "image", placeholder: "Upload Photo 6", required: false },
    { key: "photo7", label: "Photo 7 (Card 5 & Gallery)", type: "image", placeholder: "Upload Photo 7", required: false },
    { key: "photo8", label: "Photo 8 (Card 6 & Scrapbook)", type: "image", placeholder: "Upload Photo 8", required: false },
    { key: "photo9", label: "Photo 9 (Card 7 & Scrapbook)", type: "image", placeholder: "Upload Photo 9", required: false },
    { key: "photo10", label: "Photo 10 (Card 8 & Scrapbook)", type: "image", placeholder: "Upload Photo 10", required: false },
    { key: "photo11", label: "Photo 11 (Card 9 & Scrapbook)", type: "image", placeholder: "Upload Photo 11", required: false },
    { key: "photo12", label: "Photo 12 (Card 10 & Gallery)", type: "image", placeholder: "Upload Photo 12", required: false },
    { key: "photo13", label: "Photo 13 (Heart Collage Center)", type: "image", placeholder: "Upload Photo 13", required: false },
    { key: "photo14", label: "Photo 14 (Curtain Reveal Background)", type: "image", placeholder: "Upload Photo 14", required: false }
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
