import React, { useState, useEffect } from "react";
import { platformApi } from "../lib/supabase.js";
import { getTemplate } from "../registry/index.js";
import { getColorTheme, getFontPreset } from "../lib/linkThemes.js";

export default function PersonalizedView({ slug }) {
  const [loading, setLoading] = useState(true);
  const [linkData, setLinkData] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [nowTs, setNowTs] = useState(() => Date.now());

  useEffect(() => {
    if (!linkData?.custom_data?.unlockAt) return;
    const target = new Date(linkData.custom_data.unlockAt).getTime();
    if (isNaN(target) || Date.now() >= target) return;
    const timer = setInterval(() => setNowTs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [linkData]);

  useEffect(() => {
    let isMounted = true;

    async function loadLink() {
      setLoading(true);
      try {
        const link = await platformApi.getLinkBySlug(slug);
        if (!isMounted) return;

        if (!link) {
          setIsPaused(false);
          setNotFound(true);
          setLoading(false);
          return;
        }

        if (!link.is_active) {
          setIsPaused(true);
          setNotFound(true);
          setLoading(false);
          return;
        }

        setLinkData(link);
        setIsPaused(false);
        setNotFound(false);
        setLoading(false);

        // Dynamically set page title matching the actual template
        const tpl = getTemplate(link.template_id);
        const receiver = link.receiver_name || "Special Someone";
        const tplName = tpl ? tpl.name.split("(")[0].trim() : "Personalized Surprise";
        document.title = `${tplName} for ${receiver} ❤️ | CodeWithAbby`;

        // Record page view asynchronously
        platformApi.recordLinkView(slug).catch(() => {});
      } catch (err) {
        if (!isMounted) return;
        setNotFound(true);
        setLoading(false);
      }
    }

    if (slug) {
      loadLink();
    } else {
      setNotFound(true);
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FBF5F4] p-4 text-center">
        <div className="w-12 h-12 border-4 border-[#EE95BB]/30 border-t-[#d84b5a] rounded-full animate-spin mb-4"></div>
        <p className="font-['Montserrat'] text-sm tracking-wide text-gray-500">
          Unwrapping your personalized surprise with love... ✨
        </p>
      </div>
    );
  }

  if (notFound || !linkData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FBF5F4] p-4 font-['Montserrat']">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center shadow-lg border border-[#f1dede]">
          <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-[#fae8e8] flex items-center justify-center text-3xl">
            {isPaused ? "⏸️" : "💌"}
          </div>
          <h2 className="text-2xl font-bold text-gray-800 font-['Playfair_Display'] mb-3">
            {isPaused ? "Template Paused" : "Surprise Link Unavailable"}
          </h2>
          <p className="text-gray-600 text-sm leading-relaxed mb-6">
            {isPaused
              ? "This personalized surprise page has been temporarily paused by the creator. Please check back later!"
              : "This personalized surprise page is either inactive, has expired, or the link address is incorrect."}
          </p>
          <a
            href="/"
            className="inline-block px-6 py-2.5 rounded-full bg-[#d84b5a] hover:bg-[#c33d4b] text-white text-sm font-semibold tracking-wide transition shadow-sm"
          >
            Go to Home
          </a>

          <div className="mt-8 pt-4 border-t border-gray-100 text-xs text-gray-400">
            <span>Created by </span>
            <a
              href="https://codewithabby-portfolio.vercel.app/templates"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#d84b5a] hover:underline"
            >
              CodeWithAbby
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Scheduled Midnight Countdown Lock Screen
  const unlockAtStr = linkData.custom_data?.unlockAt;
  const unlockTargetTs = unlockAtStr ? new Date(unlockAtStr).getTime() : 0;
  if (unlockTargetTs && !isNaN(unlockTargetTs) && nowTs < unlockTargetTs) {
    const diffSec = Math.max(0, Math.floor((unlockTargetTs - nowTs) / 1000));
    const hrs = Math.floor(diffSec / 3600);
    const mins = Math.floor((diffSec % 3600) / 60);
    const secs = diffSec % 60;
    const pad = (n) => String(n).padStart(2, "0");

    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#FFF5F8] via-[#FFEAF1] to-[#FFD9E5] p-4 font-['Montserrat']">
        <div className="max-w-md w-full bg-white/90 backdrop-blur-md rounded-3xl p-8 text-center shadow-xl border border-pink-100">
          <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-rose-50 flex items-center justify-center text-4xl shadow-inner">
            ⏳
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#d84b5a] mb-2">
            Special Surprise Locked
          </p>
          <h2 className="text-2xl font-bold text-gray-900 font-['Playfair_Display'] mb-2">
            For {linkData.receiver_name || "You"} ❤️
          </h2>
          <p className="text-xs text-gray-500 mb-6">
            {linkData.sender_name || "Someone Special"} scheduled this surprise to unlock soon!
          </p>

          <div className="grid grid-cols-3 gap-2.5 mb-6">
            {[
              [pad(hrs), "Hours"],
              [pad(mins), "Minutes"],
              [pad(secs), "Seconds"]
            ].map(([val, lbl]) => (
              <div key={lbl} className="bg-rose-50/80 border border-rose-100 rounded-2xl py-3">
                <div className="text-2xl font-extrabold text-[#9E1030] font-mono">{val}</div>
                <div className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">{lbl}</div>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-gray-400">
            Unlocks on {new Date(unlockTargetTs).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
          </p>
        </div>
      </div>
    );
  }

  // Retrieve the registered template
  const template = getTemplate(linkData.template_id);

  // If this template is an independent Vercel deployment, render embedded clean iframe
  if (template && template.liveUrl) {
    const customDataPayload = {
      receiverName: linkData.receiver_name,
      senderName: linkData.sender_name,
      starName: linkData.custom_data?.starName || linkData.receiver_name,
      directorName: linkData.custom_data?.directorName || linkData.sender_name,
      birthdayPersonName: linkData.custom_data?.birthdayPersonName || linkData.receiver_name,
      ...(linkData.custom_data || {})
    };

    // Filter payload for safe hash transfer (exclude heavy base64 strings)
    const cleanPayload = {};
    Object.keys(customDataPayload).forEach((k) => {
      const val = customDataPayload[k];
      if (val === undefined || val === null || k === "photos") return;
      const str = String(val);
      if (str.startsWith("data:") || str.length > 2000) return;
      cleanPayload[k] = val;
    });

    // CRITICAL FIX FOR 414 URI_TOO_LONG:
    // 1. Keep the HTTP query string tiny (?slug=...) so Vercel Edge Server never returns 414 URI_TOO_LONG
    // 2. Put customization JSON into the URL hash (#agy_data=...) which is client-side only and NEVER sent over HTTP to Vercel
    const hashData = encodeURIComponent(JSON.stringify(cleanPayload));
    const iframeUrl = `${template.liveUrl}?slug=${encodeURIComponent(slug)}#agy_data=${hashData}`;

    const sendDataToIframe = (iframeEl) => {
      if (!iframeEl || !iframeEl.contentWindow) return;
      const msg = { type: "AGY_INIT_DATA", payload: customDataPayload };
      try {
        iframeEl.contentWindow.postMessage(msg, "*");
      } catch (e) {}
    };

    return (
      <div className="w-full h-screen overflow-hidden bg-black">
        <iframe
          src={iframeUrl}
          title={template.name}
          className="w-full h-full border-0"
          allow="autoplay; camera; microphone"
          onLoad={(e) => {
            const el = e.target;
            sendDataToIframe(el);
            setTimeout(() => sendDataToIframe(el), 300);
            setTimeout(() => sendDataToIframe(el), 800);
            setTimeout(() => sendDataToIframe(el), 1800);
          }}
        />
      </div>
    );
  }

  const TemplateComponent = template ? template.component : null;

  if (!TemplateComponent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FBF5F4] p-4 font-['Montserrat']">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center shadow-lg border border-[#f1dede]">
          <h2 className="text-xl font-bold text-gray-800 mb-2">Template Not Found</h2>
          <p className="text-gray-600 text-sm">Template `{linkData.template_id}` is not currently available.</p>
        </div>
      </div>
    );
  }

  const colorTheme = getColorTheme(linkData.custom_data?.themePreset);
  const fontPreset = getFontPreset(linkData.custom_data?.fontPreset);
  const hasCustomTheme = colorTheme.id !== "default" || fontPreset.id !== "default";

  return (
    <div
      style={
        hasCustomTheme
          ? {
              ...(colorTheme.bg ? { backgroundColor: colorTheme.bg, "--theme-accent": colorTheme.accent } : {}),
              ...(fontPreset.css ? { fontFamily: fontPreset.css } : {})
            }
          : undefined
      }
      className={hasCustomTheme ? "min-h-screen transition-colors" : undefined}
    >
      <TemplateComponent
        senderName={linkData.sender_name}
        receiverName={linkData.receiver_name}
        customData={linkData.custom_data}
      />
    </div>
  );
}
