import React, { useState, useEffect, useRef } from "react";
import QRCode from "qrcode";
import { Download, Sparkles, Heart, Film, Gift, Check, Share2 } from "lucide-react";

export default function QrCardModal({ link, url, onClose }) {
  const [selectedStyle, setSelectedStyle] = useState("heart"); // "heart" | "cinema" | "gift" | "minimal"
  const [previewSrc, setPreviewSrc] = useState("");
  const [downloading, setDownloading] = useState(false);

  const recipient = link?.receiver_name || "Special Someone";
  const sender = link?.sender_name || "CodeWithAbby";

  // Function to render the card onto canvas and return base64
  const renderCardToCanvas = (targetCanvas, forDownload = false) => {
    return new Promise(async (resolve) => {
      const width = forDownload ? 800 : 360;
      const height = forDownload ? 1040 : 468;
      const scale = width / 800;

      targetCanvas.width = width;
      targetCanvas.height = height;
      const ctx = targetCanvas.getContext("2d");

      // 1. Generate base QR matrix
      // Using 'H' error correction so the heart cutout or clip doesn't affect scannability!
      const qrDataUri = await QRCode.toDataURL(url, {
        errorCorrectionLevel: "H",
        margin: 1,
        width: Math.floor(480 * scale),
        color: {
          dark: selectedStyle === "cinema" ? "#d4af37" : selectedStyle === "heart" ? "#c33d4b" : "#1e293b",
          light: "#ffffff"
        }
      });

      const qrImg = new Image();
      qrImg.onload = () => {
        // --- BACKGROUND ---
        if (selectedStyle === "heart") {
          // Soft Warm Romantic Gradient
          const grad = ctx.createLinearGradient(0, 0, width, height);
          grad.addColorStop(0, "#fff5f6");
          grad.addColorStop(1, "#fde5ea");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, width, height);

          // Outer Card Frame
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.roundRect(30 * scale, 30 * scale, 740 * scale, 980 * scale, 36 * scale);
          ctx.fill();
          ctx.strokeStyle = "#fad0d6";
          ctx.lineWidth = 4 * scale;
          ctx.stroke();

          // Title
          ctx.font = `bold ${28 * scale}px sans-serif`;
          ctx.fillStyle = "#d84b5a";
          ctx.textAlign = "center";
          ctx.fillText("💖 SCAN FOR YOUR SURPRISE 💖", width / 2, 95 * scale);

          ctx.font = `italic ${18 * scale}px Georgia`;
          ctx.fillStyle = "#8a7074";
          ctx.fillText("A special website made with love", width / 2, 130 * scale);

          // --- FULL HEART-SHAPED QR CODE ---
          // Save canvas state before clipping into a Heart Shape!
          ctx.save();
          ctx.beginPath();
          const hx = width / 2;
          const hy = 370 * scale;
          const s = 1.35 * scale;

          // Mathematical smooth heart path
          ctx.moveTo(hx, hy);
          ctx.bezierCurveTo(hx - 200 * s, hy - 200 * s, hx - 300 * s, hy + 70 * s, hx, hy + 280 * s);
          ctx.bezierCurveTo(hx + 300 * s, hy + 70 * s, hx + 200 * s, hy - 200 * s, hx, hy);
          ctx.closePath();

          // Clip to heart!
          ctx.clip();

          // Draw QR inside heart shape
          const qrSize = 480 * scale;
          ctx.drawImage(qrImg, width / 2 - qrSize / 2, 175 * scale, qrSize, qrSize);
          ctx.restore();

          // Heart Outline Border
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.bezierCurveTo(hx - 200 * s, hy - 200 * s, hx - 300 * s, hy + 70 * s, hx, hy + 280 * s);
          ctx.bezierCurveTo(hx + 300 * s, hy + 70 * s, hx + 200 * s, hy - 200 * s, hx, hy);
          ctx.closePath();
          ctx.strokeStyle = "#d84b5a";
          ctx.lineWidth = 5 * scale;
          ctx.stroke();
          ctx.restore();

          // Recipient & Sender Text
          ctx.font = `bold ${34 * scale}px Georgia`;
          ctx.fillStyle = "#2d1f21";
          ctx.textAlign = "center";
          ctx.fillText(`For ${recipient}`, width / 2, 830 * scale);

          ctx.font = `${20 * scale}px sans-serif`;
          ctx.fillStyle = "#8a7074";
          ctx.fillText(`With love, from ${sender}`, width / 2, 875 * scale);

          ctx.font = `${14 * scale}px monospace`;
          ctx.fillStyle = "#b0999c";
          ctx.fillText("Scan with phone camera to open", width / 2, 940 * scale);

        } else if (selectedStyle === "cinema") {
          // Luxury Black & Gold VIP Cinema Ticket
          const grad = ctx.createLinearGradient(0, 0, width, height);
          grad.addColorStop(0, "#191516");
          grad.addColorStop(1, "#0d0a0b");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, width, height);

          ctx.strokeStyle = "#e5b869";
          ctx.lineWidth = 5 * scale;
          ctx.strokeRect(30 * scale, 30 * scale, 740 * scale, 980 * scale);

          ctx.font = `bold ${20 * scale}px monospace`;
          ctx.fillStyle = "#e5b869";
          ctx.textAlign = "center";
          ctx.fillText("★ ★ ★ ADMIT ONE &bull; VIP CINEMA PASS ★ ★ ★", width / 2, 100 * scale);

          ctx.font = `bold ${38 * scale}px Georgia`;
          ctx.fillStyle = "#ffffff";
          ctx.fillText("BIRTHDAY PREMIERE", width / 2, 155 * scale);

          // White QR Backplate
          const qrBox = 440 * scale;
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.roundRect(width / 2 - qrBox / 2, 220 * scale, qrBox, qrBox, 24 * scale);
          ctx.fill();

          ctx.drawImage(qrImg, width / 2 - (qrBox - 30 * scale) / 2, 235 * scale, qrBox - 30 * scale, qrBox - 30 * scale);

          ctx.font = `bold ${32 * scale}px Georgia`;
          ctx.fillStyle = "#e5b869";
          ctx.fillText(`Starring: ${recipient}`, width / 2, 750 * scale);

          ctx.font = `${20 * scale}px sans-serif`;
          ctx.fillStyle = "#a89f91";
          ctx.fillText(`Directed by: ${sender}`, width / 2, 800 * scale);

          ctx.font = `${14 * scale}px monospace`;
          ctx.fillStyle = "#8a7e6b";
          ctx.fillText("🎬 SCAN CAMERA TO WATCH SHOW 🎬", width / 2, 890 * scale);

        } else if (selectedStyle === "gift") {
          // Birthday Gift Box Tag
          const grad = ctx.createLinearGradient(0, 0, width, height);
          grad.addColorStop(0, "#fffbe6");
          grad.addColorStop(1, "#fff0f5");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, width, height);

          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.roundRect(30 * scale, 30 * scale, 740 * scale, 980 * scale, 32 * scale);
          ctx.fill();
          ctx.strokeStyle = "#f3b0c3";
          ctx.lineWidth = 4 * scale;
          ctx.stroke();

          ctx.font = `bold ${32 * scale}px sans-serif`;
          ctx.fillStyle = "#e6396e";
          ctx.textAlign = "center";
          ctx.fillText("🎂 HAPPY BIRTHDAY! 🎁", width / 2, 110 * scale);

          ctx.font = `${18 * scale}px sans-serif`;
          ctx.fillStyle = "#736468";
          ctx.fillText("A special birthday story is waiting for you", width / 2, 150 * scale);

          const qrSize = 440 * scale;
          ctx.drawImage(qrImg, width / 2 - qrSize / 2, 220 * scale, qrSize, qrSize);

          ctx.font = `bold ${34 * scale}px sans-serif`;
          ctx.fillStyle = "#2b2326";
          ctx.fillText(`Happy Birthday ${recipient}! 🎉`, width / 2, 750 * scale);

          ctx.font = `${20 * scale}px sans-serif`;
          ctx.fillStyle = "#736468";
          ctx.fillText(`From: ${sender}`, width / 2, 800 * scale);

          ctx.font = `${14 * scale}px monospace`;
          ctx.fillStyle = "#b59ea4";
          ctx.fillText("Scan with any camera app", width / 2, 890 * scale);

        } else {
          // Minimal Clean Card
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, width, height);

          ctx.strokeStyle = "#e2e8f0";
          ctx.lineWidth = 3 * scale;
          ctx.beginPath();
          ctx.roundRect(30 * scale, 30 * scale, 740 * scale, 980 * scale, 24 * scale);
          ctx.stroke();

          ctx.font = `bold ${28 * scale}px sans-serif`;
          ctx.fillStyle = "#0f172a";
          ctx.textAlign = "center";
          ctx.fillText("YOUR PERSONALIZED WEBSITE", width / 2, 120 * scale);

          const qrSize = 440 * scale;
          ctx.drawImage(qrImg, width / 2 - qrSize / 2, 220 * scale, qrSize, qrSize);

          ctx.font = `bold ${32 * scale}px sans-serif`;
          ctx.fillStyle = "#0f172a";
          ctx.fillText(recipient, width / 2, 750 * scale);

          ctx.font = `${20 * scale}px sans-serif`;
          ctx.fillStyle = "#64748b";
          ctx.fillText(`Created by ${sender}`, width / 2, 800 * scale);

          ctx.font = `${13 * scale}px monospace`;
          ctx.fillStyle = "#94a3b8";
          ctx.fillText("Point your phone camera to scan", width / 2, 890 * scale);
        }

        resolve(targetCanvas.toDataURL("image/png"));
      };
      qrImg.src = qrDataUri;
    });
  };

  // Update preview when style changes
  useEffect(() => {
    if (!url) return;
    const canvas = document.createElement("canvas");
    renderCardToCanvas(canvas, false).then((uri) => setPreviewSrc(uri));
  }, [url, selectedStyle]);

  // Download high-resolution PNG
  const handleDownload = async () => {
    setDownloading(true);
    const canvas = document.createElement("canvas");
    const fullResUri = await renderCardToCanvas(canvas, true);

    const a = document.createElement("a");
    a.download = `QR-${recipient.replace(/\s+/g, "_")}-${selectedStyle}.png`;
    a.href = fullResUri;
    a.click();
    setDownloading(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white max-w-md w-full rounded-3xl p-6 shadow-2xl border border-gray-100 flex flex-col max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
          <div>
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#d84b5a]" />
              Choose Printable QR Card Design
            </h3>
            <p className="text-xs text-gray-500">
              Permanent high-resolution printable card for gift boxes or frames
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 text-gray-400 hover:text-gray-700 flex items-center justify-center transition"
          >
            ✕
          </button>
        </div>

        {/* 4 Design Style Selectors */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
          <button
            type="button"
            onClick={() => setSelectedStyle("heart")}
            className={`p-2 rounded-xl border text-center transition flex flex-col items-center gap-1 ${
              selectedStyle === "heart"
                ? "border-[#d84b5a] bg-red-50 text-[#d84b5a] font-bold shadow-2xs"
                : "border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Heart className="w-4 h-4 text-[#d84b5a]" />
            <span className="text-[11px]">Heart Shape ❤️</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedStyle("cinema")}
            className={`p-2 rounded-xl border text-center transition flex flex-col items-center gap-1 ${
              selectedStyle === "cinema"
                ? "border-amber-500 bg-amber-50 text-amber-900 font-bold shadow-2xs"
                : "border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Film className="w-4 h-4 text-amber-600" />
            <span className="text-[11px]">Cinema Ticket</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedStyle("gift")}
            className={`p-2 rounded-xl border text-center transition flex flex-col items-center gap-1 ${
              selectedStyle === "gift"
                ? "border-pink-500 bg-pink-50 text-pink-700 font-bold shadow-2xs"
                : "border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Gift className="w-4 h-4 text-pink-600" />
            <span className="text-[11px]">Birthday Tag</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedStyle("minimal")}
            className={`p-2 rounded-xl border text-center transition flex flex-col items-center gap-1 ${
              selectedStyle === "minimal"
                ? "border-gray-800 bg-gray-100 text-gray-900 font-bold shadow-2xs"
                : "border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Sparkles className="w-4 h-4 text-gray-700" />
            <span className="text-[11px]">Minimal</span>
          </button>
        </div>

        {/* Live Card Preview Box */}
        <div className="flex justify-center bg-gray-50 p-3 rounded-2xl border border-gray-100 mb-4">
          {previewSrc ? (
            <img
              src={previewSrc}
              alt="QR Card Preview"
              className="max-h-[360px] w-auto rounded-xl shadow-md border border-gray-200"
            />
          ) : (
            <div className="h-[320px] flex items-center justify-center text-xs text-gray-400">
              Rendering QR card...
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            disabled={downloading || !previewSrc}
            onClick={handleDownload}
            className="flex-1 py-3 px-4 rounded-xl bg-[#d84b5a] hover:bg-[#c33d4b] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            {downloading ? "Preparing High-Res Image..." : "Download High-Res Card (PNG)"}
          </button>
        </div>
      </div>
    </div>
  );
}
