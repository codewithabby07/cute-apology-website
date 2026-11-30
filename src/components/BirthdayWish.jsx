import React from "react";

/**
 * BirthdayWish Component
 * Wraps the Cutiepage Birthday Wish v2 engine with full dynamic personalization
 */
export default function BirthdayWish({ senderName, receiverName, customData }) {
  const name = receiverName || "Srishti";
  const from = senderName || "Yashi";
  const age = (customData && customData.age) || "16";
  const date = (customData && customData.birthdayDate) || "29 November";

  const allData = {
    name,
    from,
    age,
    date,
    ...(customData || {})
  };

  const queryParams = new URLSearchParams();
  queryParams.set("agy_data", JSON.stringify(allData));
  Object.keys(allData).forEach((k) => {
    if (allData[k] !== undefined && allData[k] !== null) {
      queryParams.set(k, String(allData[k]));
    }
  });

  const iframeSrc = `/birthday-wish-template/index.html?${queryParams.toString()}`;

  return (
    <div className="relative w-full min-h-screen bg-[#fff4e3] overflow-hidden">
      <iframe
        src={iframeSrc}
        title={`Birthday Wish for ${name}`}
        className="w-full h-screen border-0 block"
        allow="autoplay; camera; microphone"
      />
    </div>
  );
}
