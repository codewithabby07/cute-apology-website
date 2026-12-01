import React, { useRef, useEffect } from "react";

/**
 * BirthdayWish Component
 * Wraps the Cutiepage Birthday Wish v2 engine with full dynamic personalization
 */
export default function BirthdayWish({ senderName, receiverName, customData }) {
  const iframeRef = useRef(null);

  const name = receiverName || (customData && customData.receiverName) || "Priya";
  const from = senderName || (customData && customData.senderName) || "Someone Special";
  const age = (customData && customData.age) || "20";
  const date = (customData && customData.birthdayDate) || "28 September";
  const letter = (customData && (customData.birthdayLetter || customData.letter)) || "";
  const photo = (customData && (customData.photo || customData.photoUrl)) || "";
  const stat1Sub = (customData && (customData.mainCharacterDays || customData.stat1Sub)) || "";
  const stat2Sub = (customData && (customData.topMood || customData.stat2Sub)) || "";

  const allData = {
    name,
    from,
    age,
    date,
    receiverName: name,
    senderName: from,
    birthdayDate: date,
    letter,
    photo,
    hideDefaultPhoto: !photo && !(customData && customData.photo1),
    stat1Sub,
    stat2Sub,
    ...(customData || {})
  };

  // CRITICAL FIX FOR 414 URI_TOO_LONG:
  // 1. Keep HTTP query params tiny (< 150 bytes) so Vercel edge server never rejects request with 414 URI_TOO_LONG
  const safeQueryParams = new URLSearchParams();
  if (name) safeQueryParams.set("name", String(name).slice(0, 80));
  if (from) safeQueryParams.set("from", String(from).slice(0, 80));
  if (age) safeQueryParams.set("age", String(age).slice(0, 10));
  if (date) safeQueryParams.set("date", String(date).slice(0, 40));
  if (stat1Sub && stat1Sub.length < 80) safeQueryParams.set("stat1Sub", stat1Sub);
  if (stat2Sub && stat2Sub.length < 80) safeQueryParams.set("stat2Sub", stat2Sub);

  // 2. Put customization JSON into URL hash (#agy_data=...) which is client-side only and NEVER sent over HTTP to Vercel
  const cleanHashData = {};
  Object.keys(allData).forEach((k) => {
    const val = allData[k];
    if (val === undefined || val === null || k === "photos") return;
    const str = String(val);
    if (str.startsWith("data:") || str.length > 2000) return;
    cleanHashData[k] = val;
  });
  const hashString = encodeURIComponent(JSON.stringify(cleanHashData));

  const iframeSrc = `/birthday-wish-template/index.html?${safeQueryParams.toString()}#agy_data=${hashString}`;

  // Robust postMessage + direct same-origin bridge communication for full payload including Base64 photos
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const sendPayload = () => {
      try {
        if (iframe.contentWindow) {
          // Direct same-origin assignment for instant zero-latency rendering
          iframe.contentWindow.__TEMPLATE_DATA__ = allData;
          if (typeof iframe.contentWindow.reapplyPersonalization === "function") {
            iframe.contentWindow.reapplyPersonalization(allData);
          }
          // postMessage broadcast
          iframe.contentWindow.postMessage({ type: "AGY_INIT_DATA", payload: allData }, "*");
        }
      } catch (e) {}
    };

    iframe.addEventListener("load", sendPayload);
    sendPayload();
    const t1 = setTimeout(sendPayload, 100);
    const t2 = setTimeout(sendPayload, 300);
    const t3 = setTimeout(sendPayload, 700);
    const t4 = setTimeout(sendPayload, 1500);

    return () => {
      iframe.removeEventListener("load", sendPayload);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [allData]);

  return (
    <div className="relative w-full min-h-screen bg-[#fff4e3] overflow-hidden">
      <iframe
        ref={iframeRef}
        src={iframeSrc}
        title={`Birthday Wish for ${name}`}
        className="w-full h-screen border-0 block"
        allow="autoplay; camera; microphone"
      />
    </div>
  );
}
