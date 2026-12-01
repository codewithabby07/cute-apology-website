import React, { useState, useEffect, useRef } from "react";
import QRCode from "qrcode";
import { Download, Sparkles, Heart, Film, Gift, Check, Copy, Share2, X, Sliders, Palette } from "lucide-react";

export default function QrCardModal({ link, url, onClose }) {
  const [selectedStyle, setSelectedStyle] = useState("heart_reference"); // "heart_reference" | "cinema" | "gift" | "minimal"
  const [previewSrc, setPreviewSrc] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);

  // Dynamic customization state initialized from link
  const rawRecipient = link?.receiver_name || "Myyu";
  const rawSender = link?.sender_name || "Someone Special";
  const cleanUrl = url || (typeof window !== "undefined" ? window.location.href : "https://blissful-fermi-sigma.vercel.app");
  const displayDomain = cleanUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");

  const tplCheck = `${link?.template_id || ""} ${link?.custom_data?.templateId || ""} ${link?.custom_data?.templateName || ""}`.toLowerCase();
  const initialMode = /(sorry|apology|forgive|bear|rose-apology)/.test(tplCheck) ? "sorry" : "birthday";
  const [cardMode, setCardMode] = useState(initialMode);

  const getDefaultsForMode = (mode) => {
    if (mode === "sorry") {
      return {
        title: `I'm Really Sorry ${rawRecipient}`,
        subtitle: "OPEN THIS LITTLE APOLOGY FROM MY HEART 🥺",
        note: `sincerely yours · made for ${rawRecipient} 💗`
      };
    }
    return {
      title: `Happy Birthday ${rawRecipient}`,
      subtitle: "OPEN YOUR SPECIAL BIRTHDAY SURPRISE 🎂",
      note: `with all my love · for ${rawRecipient} 🍵`
    };
  };

  const initialDefaults = getDefaultsForMode(initialMode);
  const [cardTitle, setCardTitle] = useState(initialDefaults.title);
  const [cardSubtitle, setCardSubtitle] = useState(initialDefaults.subtitle);
  const [badgeText, setBadgeText] = useState(rawRecipient.split(" ")[0] || "Myyu");
  const [bottomNote, setBottomNote] = useState(initialDefaults.note);
  const [qrColor, setQrColor] = useState("#9E1030"); // Exact reference berry crimson

  const handleSwitchCardMode = (mode) => {
    setCardMode(mode);
    const defs = getDefaultsForMode(mode);
    setCardTitle(defs.title);
    setCardSubtitle(defs.subtitle);
    setBottomNote(defs.note);
  };

  // Color options
  const colorOptions = [
    { label: "Berry Crimson", value: "#9E1030", bg: "bg-[#9E1030]" },
    { label: "Rose Pink", value: "#E11D48", bg: "bg-[#E11D48]" },
    { label: "Classic Red", value: "#DC2626", bg: "bg-[#DC2626]" },
    { label: "Abby Orange", value: "#EA580C", bg: "bg-[#EA580C]" },
    { label: "Ice Blue", value: "#3987F5", bg: "bg-[#3987F5]" },
    { label: "Midnight", value: "#0F172A", bg: "bg-[#0F172A]" }
  ];

  // Canvas renderer
  const renderCardToCanvas = (targetCanvas, forDownload = false) => {
    return new Promise(async (resolve) => {
      const W = forDownload ? 1200 : 500;
      const H = forDownload ? 1500 : 625;
      const scale = W / 1000;

      targetCanvas.width = W;
      targetCanvas.height = H;
      const ctx = targetCanvas.getContext("2d");

      if (selectedStyle === "heart_reference") {
        // =========================================================================
        // EXACT REFERENCE DESIGN: FLOATING 3D WHITE HEART WITH CIRCULAR DOT QR CODE
        // =========================================================================

        // 1. Soft Warm Pastel Pink Gradient Background
        const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
        bgGrad.addColorStop(0, "#FFF5F8");
        bgGrad.addColorStop(0.35, "#FFEAF1");
        bgGrad.addColorStop(0.75, "#FFDEE8");
        bgGrad.addColorStop(1, "#FFD5E2");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // Subtle radial ambient glow
        const radial = ctx.createRadialGradient(W / 2, 540 * scale, 60 * scale, W / 2, 540 * scale, 480 * scale);
        radial.addColorStop(0, "rgba(255, 255, 255, 0.78)");
        radial.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = radial;
        ctx.fillRect(0, 0, W, H);

        const primaryColor = qrColor;
        const accentColor = "#E11D48";

        // 2. Top Header Title
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `700 ${38 * scale}px "Playfair Display", Georgia, serif`;
        ctx.fillStyle = primaryColor;
        ctx.fillText(cardTitle + "  💗", W / 2, 70 * scale);

        // Top Header Subtitle
        ctx.font = `700 ${13 * scale}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = primaryColor;
        ctx.fillText(cardSubtitle, W / 2, 108 * scale);

        // 3. Draw Floating White Heart Container
        const hCenterX = W / 2;
        const hCenterY = 515 * scale;
        const hScale = 1.05 * scale;

        function traceHeart(ox, oy, s) {
          ctx.beginPath();
          ctx.moveTo(ox, oy - 225 * s);
          ctx.bezierCurveTo(ox - 130 * s, oy - 355 * s, ox - 380 * s, oy - 310 * s, ox - 380 * s, oy - 135 * s);
          ctx.bezierCurveTo(ox - 380 * s, oy + 45 * s, ox - 210 * s, oy + 195 * s, ox, oy + 360 * s);
          ctx.bezierCurveTo(ox + 210 * s, oy + 195 * s, ox + 380 * s, oy + 45 * s, ox + 380 * s, oy - 135 * s);
          ctx.bezierCurveTo(ox + 380 * s, oy - 310 * s, ox + 130 * s, oy - 355 * s, ox, oy - 225 * s);
          ctx.closePath();
        }

        // Outer Soft Glow Shadow for Heart
        ctx.save();
        ctx.shadowColor = "rgba(225, 29, 72, 0.16)";
        ctx.shadowBlur = 32 * scale;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 16 * scale;
        traceHeart(hCenterX, hCenterY, hScale);
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
        ctx.restore();

        // Outer Double Pink Border
        ctx.save();
        traceHeart(hCenterX, hCenterY, hScale);
        ctx.strokeStyle = "#FBBFCD";
        ctx.lineWidth = 10 * scale;
        ctx.stroke();

        // Inner Crisp White Border Stroke
        traceHeart(hCenterX, hCenterY, hScale);
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 4 * scale;
        ctx.stroke();
        ctx.restore();

        // 4. Generate QR Matrix with 'H' error correction
        const qr = QRCode.create(cleanUrl, { errorCorrectionLevel: "H" });
        const qrSize = qr.modules.size;
        const qrBoxSize = 430 * scale;
        const qrLeft = (W - qrBoxSize) / 2;
        const qrTop = 320 * scale;
        const cellSize = qrBoxSize / qrSize;

        function isFinder(r, c) {
          if (r < 7 && c < 7) return true;
          if (r < 7 && c >= qrSize - 7) return true;
          if (r >= qrSize - 7 && c < 7) return true;
          return false;
        }

        const centerRadiusCells = 4.2;
        const centerCell = qrSize / 2;
        function isCenterBadge(r, c) {
          const dr = (r + 0.5) - centerCell;
          const dc = (c + 0.5) - centerCell;
          return Math.sqrt(dr * dr + dc * dc) <= centerRadiusCells;
        }

        // Draw QR Circular Body Dots
        ctx.fillStyle = primaryColor;
        for (let r = 0; r < qrSize; r++) {
          for (let c = 0; c < qrSize; c++) {
            if (qr.modules.get(r, c) && !isFinder(r, c) && !isCenterBadge(r, c)) {
              const cx = qrLeft + (c + 0.5) * cellSize;
              const cy = qrTop + (r + 0.5) * cellSize;
              const radius = (cellSize / 2) * 0.94;
              ctx.beginPath();
              ctx.arc(cx, cy, radius, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // 5. Draw 3 Corner Finder Patterns
        function drawFinderPattern(startCol, startRow) {
          const fx = qrLeft + startCol * cellSize;
          const fy = qrTop + startRow * cellSize;
          const fSize = 7 * cellSize;
          const radiusOuter = cellSize * 2.2;
          const radiusInner = cellSize * 1.5;

          // Outer rounded rect
          ctx.fillStyle = primaryColor;
          ctx.beginPath();
          ctx.roundRect(fx, fy, fSize, fSize, radiusOuter);
          ctx.fill();

          // Inner white cutout
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          ctx.roundRect(fx + cellSize, fy + cellSize, fSize - 2 * cellSize, fSize - 2 * cellSize, radiusInner);
          ctx.fill();

          // Center solid rounded dot
          ctx.fillStyle = primaryColor;
          ctx.beginPath();
          ctx.roundRect(fx + 2 * cellSize, fy + 2 * cellSize, fSize - 4 * cellSize, fSize - 4 * cellSize, cellSize * 1.2);
          ctx.fill();
        }

        drawFinderPattern(0, 0);
        drawFinderPattern(qrSize - 7, 0);
        drawFinderPattern(0, qrSize - 7);

        // 6. Center Heart Badge inside QR code
        const badgeCenterX = qrLeft + qrBoxSize / 2;
        const badgeCenterY = qrTop + qrBoxSize / 2;
        const badgeRadius = 49 * scale;

        // White circular backing
        ctx.save();
        ctx.shadowColor = "rgba(158, 16, 48, 0.22)";
        ctx.shadowBlur = 12 * scale;
        ctx.shadowOffsetY = 3 * scale;
        ctx.beginPath();
        ctx.arc(badgeCenterX, badgeCenterY, badgeRadius, 0, Math.PI * 2);
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
        ctx.restore();

        // Border for badge circle
        ctx.strokeStyle = "#FFE0E8";
        ctx.lineWidth = 3 * scale;
        ctx.beginPath();
        ctx.arc(badgeCenterX, badgeCenterY, badgeRadius, 0, Math.PI * 2);
        ctx.stroke();

        // Cute pink/crimson heart inside the badge
        function drawSmallHeart(cx, cy, s) {
          ctx.beginPath();
          ctx.moveTo(cx, cy - 8 * s);
          ctx.bezierCurveTo(cx - 16 * s, cy - 24 * s, cx - 34 * s, cy - 4 * s, cx, cy + 24 * s);
          ctx.bezierCurveTo(cx + 34 * s, cy - 4 * s, cx + 16 * s, cy - 24 * s, cx, cy - 8 * s);
          ctx.closePath();
          ctx.fillStyle = accentColor;
          ctx.fill();
        }
        drawSmallHeart(badgeCenterX, badgeCenterY + 1 * scale, 0.96 * scale);

        // Name inside the heart badge
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `700 ${13 * scale}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(badgeText.slice(0, 10), badgeCenterX, badgeCenterY - 2 * scale);

        // Tiny heart under the name
        ctx.font = `600 ${10 * scale}px sans-serif`;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText("♡", badgeCenterX, badgeCenterY + 12 * scale);

        // 7. Bottom Footer Text
        ctx.font = `700 ${24 * scale}px "Playfair Display", Georgia, serif`;
        ctx.fillStyle = primaryColor;
        ctx.fillText("Scan with Your Phone Camera ✦", W / 2, 975 * scale);

        // Clean Domain URL
        ctx.font = `700 ${16 * scale}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillStyle = primaryColor;
        ctx.fillText(displayDomain, W / 2, 1020 * scale);

        // Romantic italic sign-off
        ctx.font = `italic ${16 * scale}px "Playfair Display", Georgia, serif`;
        ctx.fillStyle = primaryColor;
        ctx.fillText(bottomNote, W / 2, 1055 * scale);

      } else if (selectedStyle === "cinema") {
        // Luxury Black & Gold VIP Cinema Ticket
        const grad = ctx.createLinearGradient(0, 0, W, H);
        grad.addColorStop(0, "#191516");
        grad.addColorStop(1, "#0d0a0b");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        ctx.strokeStyle = "#e5b869";
        ctx.lineWidth = 5 * scale;
        ctx.strokeRect(30 * scale, 30 * scale, W - 60 * scale, H - 60 * scale);

        ctx.font = `bold ${18 * scale}px monospace`;
        ctx.fillStyle = "#e5b869";
        ctx.textAlign = "center";
        ctx.fillText("★ ★ ★ ADMIT ONE · VIP CINEMA PASS ★ ★ ★", W / 2, 100 * scale);

        ctx.font = `bold ${36 * scale}px Georgia`;
        ctx.fillStyle = "#ffffff";
        ctx.fillText(cardTitle, W / 2, 160 * scale);

        // White QR Backplate
        const qrBox = 440 * scale;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.roundRect(W / 2 - qrBox / 2, 240 * scale, qrBox, qrBox, 24 * scale);
        ctx.fill();

        const qrDataUri = await QRCode.toDataURL(cleanUrl, { errorCorrectionLevel: "H", margin: 1, width: qrBox });
        const qrImg = new Image();
        await new Promise(r => { qrImg.onload = r; qrImg.src = qrDataUri; });
        ctx.drawImage(qrImg, W / 2 - (qrBox - 30 * scale) / 2, 255 * scale, qrBox - 30 * scale, qrBox - 30 * scale);

        ctx.font = `bold ${30 * scale}px Georgia`;
        ctx.fillStyle = "#e5b869";
        ctx.fillText(`Starring: ${rawRecipient}`, W / 2, 800 * scale);

        ctx.font = `${18 * scale}px sans-serif`;
        ctx.fillStyle = "#a89f91";
        ctx.fillText(bottomNote, W / 2, 850 * scale);

        ctx.font = `${14 * scale}px monospace`;
        ctx.fillStyle = "#e5b869";
        ctx.fillText(displayDomain, W / 2, 910 * scale);

      } else if (selectedStyle === "gift") {
        // Birthday Gift Tag
        const grad = ctx.createLinearGradient(0, 0, W, H);
        grad.addColorStop(0, "#FFFBEB");
        grad.addColorStop(1, "#FFF1F2");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.roundRect(30 * scale, 30 * scale, W - 60 * scale, H - 60 * scale, 32 * scale);
        ctx.fill();
        ctx.strokeStyle = "#F43F5E";
        ctx.lineWidth = 4 * scale;
        ctx.stroke();

        ctx.font = `bold ${34 * scale}px sans-serif`;
        ctx.fillStyle = "#E11D48";
        ctx.textAlign = "center";
        ctx.fillText(cardTitle, W / 2, 110 * scale);

        ctx.font = `${16 * scale}px sans-serif`;
        ctx.fillStyle = "#64748B";
        ctx.fillText(cardSubtitle, W / 2, 155 * scale);

        const qrBox = 440 * scale;
        const qrDataUri = await QRCode.toDataURL(cleanUrl, { errorCorrectionLevel: "H", margin: 1, width: qrBox });
        const qrImg = new Image();
        await new Promise(r => { qrImg.onload = r; qrImg.src = qrDataUri; });
        ctx.drawImage(qrImg, W / 2 - qrBox / 2, 230 * scale, qrBox, qrBox);

        ctx.font = `bold ${28 * scale}px sans-serif`;
        ctx.fillStyle = "#0F172A";
        ctx.fillText(`For ${rawRecipient} ${cardMode === "sorry" ? "🥺" : "🎉"}`, W / 2, 780 * scale);

        ctx.font = `${18 * scale}px sans-serif`;
        ctx.fillStyle = "#64748B";
        ctx.fillText(bottomNote, W / 2, 830 * scale);

        ctx.font = `${14 * scale}px monospace`;
        ctx.fillStyle = "#E11D48";
        ctx.fillText(displayDomain, W / 2, 890 * scale);

      } else {
        // Minimal Clean Card
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, W, H);

        ctx.strokeStyle = "#E2E8F0";
        ctx.lineWidth = 3 * scale;
        ctx.beginPath();
        ctx.roundRect(30 * scale, 30 * scale, W - 60 * scale, H - 60 * scale, 24 * scale);
        ctx.stroke();

        ctx.font = `bold ${28 * scale}px sans-serif`;
        ctx.fillStyle = "#0F172A";
        ctx.textAlign = "center";
        ctx.fillText(cardTitle, W / 2, 120 * scale);

        const qrBox = 440 * scale;
        const qrDataUri = await QRCode.toDataURL(cleanUrl, { errorCorrectionLevel: "H", margin: 1, width: qrBox });
        const qrImg = new Image();
        await new Promise(r => { qrImg.onload = r; qrImg.src = qrDataUri; });
        ctx.drawImage(qrImg, W / 2 - qrBox / 2, 230 * scale, qrBox, qrBox);

        ctx.font = `bold ${30 * scale}px sans-serif`;
        ctx.fillStyle = "#0F172A";
        ctx.fillText(rawRecipient, W / 2, 780 * scale);

        ctx.font = `${18 * scale}px sans-serif`;
        ctx.fillStyle = "#64748B";
        ctx.fillText(bottomNote, W / 2, 830 * scale);

        ctx.font = `${14 * scale}px monospace`;
        ctx.fillStyle = "#94A3B8";
        ctx.fillText(displayDomain, W / 2, 890 * scale);
      }

      resolve(targetCanvas.toDataURL("image/png"));
    });
  };

  // Re-render preview whenever style, colors or custom texts change
  useEffect(() => {
    if (!cleanUrl) return;
    const canvas = document.createElement("canvas");
    renderCardToCanvas(canvas, false).then((uri) => setPreviewSrc(uri));
  }, [cleanUrl, selectedStyle, cardTitle, cardSubtitle, badgeText, bottomNote, qrColor]);

  // Download high-resolution 1200x1500 PNG
  const handleDownload = async () => {
    setDownloading(true);
    const canvas = document.createElement("canvas");
    const fullResUri = await renderCardToCanvas(canvas, true);

    const a = document.createElement("a");
    a.download = `QR-Card-${rawRecipient.replace(/[^a-zA-Z0-9]/g, "_")}.png`;
    a.href = fullResUri;
    a.click();
    setDownloading(false);
  };

  // Copy image to clipboard
  const handleCopyImage = async () => {
    try {
      const canvas = document.createElement("canvas");
      await renderCardToCanvas(canvas, true);
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    } catch (e) {
      // Fallback: copy link text
      navigator.clipboard.writeText(cleanUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // 1-Click Combo Share: QR Card PNG + Surprise Link together
  const handleWhatsAppShare = async () => {
    const canvas = document.createElement("canvas");
    const fullResUri = await renderCardToCanvas(canvas, true);
    const filename = `QR-Card-${rawRecipient.replace(/[^a-zA-Z0-9]/g, "_")}.png`;
    const shareText = `Hey ${rawRecipient}! ❤️ Here is your special surprise website & QR Card:\n\n🔗 ${cleanUrl}\n\nScan the QR or tap the link to open your surprise! ✨`;

    try {
      if (navigator.share && navigator.canShare) {
        const res = await fetch(fullResUri);
        const blob = await res.blob();
        const file = new File([blob], filename, { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `${cardTitle}`,
            text: shareText,
            files: [file]
          });
          return;
        }
      }
    } catch (e) {}

    // Desktop fallback: download PNG + copy image + open WhatsApp with link
    const a = document.createElement("a");
    a.download = filename;
    a.href = fullResUri;
    a.click();

    try {
      canvas.toBlob(async (blob) => {
        if (blob && navigator.clipboard && window.ClipboardItem) {
          await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]).catch(() => {});
        }
      });
    } catch (e) {}

    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`, "_blank");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white max-w-xl w-full rounded-3xl p-5 sm:p-6 shadow-2xl border border-pink-100 flex flex-col max-h-[94vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-rose-50 text-[#9E1030] flex items-center justify-center">
              <Heart className="w-4 h-4 fill-current" />
            </span>
            <div>
              <h3 className="text-base font-bold text-gray-900 leading-tight">
                Special Surprise QR Card Studio
              </h3>
              <p className="text-xs text-gray-500">
                High-resolution printable & shareable card matching your design
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 text-gray-400 hover:text-gray-700 flex items-center justify-center transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Occasion Mode Toggle: Birthday vs Sorry */}
        <div className="grid grid-cols-2 gap-1.5 mb-2.5 p-1 rounded-xl bg-gray-100">
          <button
            type="button"
            onClick={() => handleSwitchCardMode("birthday")}
            className={`py-1.5 px-3 rounded-lg text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
              cardMode === "birthday"
                ? "bg-white text-[#9E1030] shadow-xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            🎂 Birthday QR
          </button>
          <button
            type="button"
            onClick={() => handleSwitchCardMode("sorry")}
            className={`py-1.5 px-3 rounded-lg text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
              cardMode === "sorry"
                ? "bg-white text-[#9E1030] shadow-xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            🥺 Sorry / Apology QR
          </button>
        </div>

        {/* Style Selection Tabs */}
        <div className="grid grid-cols-4 gap-1.5 mb-3">
          {[
            { id: "heart_reference", label: "Heart Surprise 💖", icon: Heart },
            { id: "cinema", label: "Cinema VIP 🎬", icon: Film },
            { id: "gift", label: cardMode === "sorry" ? "Sorry Card 🥺" : "Birthday Tag 🎂", icon: Gift },
            { id: "minimal", label: "Minimal ✨", icon: Sparkles }
          ].map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setSelectedStyle(st.id)}
              className={`p-2 rounded-xl border text-center transition flex flex-col items-center gap-1 cursor-pointer ${
                selectedStyle === st.id
                  ? "border-[#9E1030] bg-rose-50 text-[#9E1030] font-bold shadow-xs scale-[1.02]"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              <st.icon className="w-3.5 h-3.5" />
              <span className="text-[10px] truncate max-w-full">{st.label}</span>
            </button>
          ))}
        </div>

        {/* Toggle Customization Controls */}
        <div className="mb-3">
          <button
            type="button"
            onClick={() => setShowCustomize(!showCustomize)}
            className="w-full py-1.5 px-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-semibold flex items-center justify-between transition cursor-pointer border border-gray-200"
          >
            <span className="flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-[#9E1030]" />
              {showCustomize ? "Hide Card Customization" : "Customize Title, Names & Colors"}
            </span>
            <span className="text-[11px] text-[#9E1030] font-bold">
              {showCustomize ? "▲ Close" : "▼ Edit"}
            </span>
          </button>

          {showCustomize && (
            <div className="mt-2.5 p-3 rounded-2xl bg-rose-50/50 border border-pink-100 space-y-2.5 text-xs animate-fadeIn">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                    Card Title
                  </label>
                  <input
                    type="text"
                    value={cardTitle}
                    onChange={(e) => setCardTitle(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-900 text-xs focus:outline-none focus:border-[#9E1030]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                    Center Heart Name
                  </label>
                  <input
                    type="text"
                    value={badgeText}
                    onChange={(e) => setBadgeText(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-900 text-xs focus:outline-none focus:border-[#9E1030]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                  Card Subtitle
                </label>
                <input
                  type="text"
                  value={cardSubtitle}
                  onChange={(e) => setCardSubtitle(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-900 text-xs focus:outline-none focus:border-[#9E1030]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                  Bottom Sign-off Note
                </label>
                <input
                  type="text"
                  value={bottomNote}
                  onChange={(e) => setBottomNote(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-900 text-xs focus:outline-none focus:border-[#9E1030]"
                />
              </div>

              {/* Color Swatches */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                  QR Dot Color
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {colorOptions.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setQrColor(c.value)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 border transition cursor-pointer ${
                        qrColor === c.value
                          ? "border-gray-900 bg-white text-gray-900 shadow-xs"
                          : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      <span className={`w-3 h-3 rounded-full ${c.bg}`} />
                      <span>{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Live Card Preview Box */}
        <div className="flex justify-center bg-gray-50/70 p-3 rounded-2xl border border-gray-100 mb-3.5">
          {previewSrc ? (
            <img
              src={previewSrc}
              alt="QR Card Preview"
              className="max-h-[380px] w-auto rounded-xl shadow-lg border border-pink-100 transition-all duration-200"
            />
          ) : (
            <div className="h-[340px] flex items-center justify-center text-xs text-gray-400">
              Generating high-resolution card...
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={downloading || !previewSrc}
              onClick={handleDownload}
              style={{
                background: "linear-gradient(135deg, #9E1030 0%, #be123c 100%)",
                boxShadow: "0 6px 20px -2px rgba(158, 16, 48, 0.45)"
              }}
              className="flex-1 py-3 px-4 rounded-xl text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer active:scale-98 disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              {downloading ? "Exporting High-Res PNG..." : "Download Card (Print Ready PNG)"}
            </button>

            <button
              type="button"
              onClick={handleCopyImage}
              className="py-3 px-3.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-98"
              title="Copy card image to clipboard"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? "Copied!" : "Copy"}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-98"
            >
              <Share2 className="w-3.5 h-3.5" /> 1-Click Share QR + Link
            </button>

            <a
              href={cleanUrl}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold flex items-center justify-center transition"
            >
              Open Website ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
