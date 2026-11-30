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
    stat1Sub,
    stat2Sub,
    ...(customData || {})
  };

  // Safe query params: omit large data URLs from URL query string to prevent URL length limits
  const safeQueryParams = new URLSearchParams();
  const safeDataForUrl = { ...allData };
  if (photo && photo.startsWith("data:")) {
    safeDataForUrl.photo = ""; // sent via postMessage instead
  }
  safeQueryParams.set("agy_data", JSON.stringify(safeDataForUrl));
  Object.keys(safeDataForUrl).forEach((k) => {
    if (safeDataForUrl[k] !== undefined && safeDataForUrl[k] !== null && typeof safeDataForUrl[k] !== "object") {
      safeQueryParams.set(k, String(safeDataForUrl[k]));
    }
  });

  const iframeSrc = `/birthday-wish-template/index.html?${safeQueryParams.toString()}`;

  // Robust postMessage communication for full payload including Base64 photos
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const sendPayload = () => {
      try {
        if (iframe.contentWindow) {
          iframe.contentWindow.postMessage({ type: "AGY_INIT_DATA", payload: allData }, "*");
        }
      } catch (e) {}
    };

    iframe.addEventListener("load", sendPayload);
    sendPayload();
    const t1 = setTimeout(sendPayload, 200);
    const t2 = setTimeout(sendPayload, 600);
    const t3 = setTimeout(sendPayload, 1200);

    return () => {
      iframe.removeEventListener("load", sendPayload);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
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
