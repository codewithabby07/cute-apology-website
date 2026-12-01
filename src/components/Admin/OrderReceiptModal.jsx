import React, { useState, useEffect, useRef } from "react";
import QRCode from "qrcode";
import { Download, Check, Copy, Share2, X, Receipt } from "lucide-react";

export default function OrderReceiptModal({ order, liveUrl, onClose }) {
  const [previewSrc, setPreviewSrc] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef(null);

  const custom = order?.custom_data || {};
  const orderId = custom.orderId || (order?.slug || "").replace("order-", "").toUpperCase() || "ORD-NEW";
  const customerName = order?.sender_name || custom.customerName || "Valued Customer";
  const receiverName = order?.receiver_name || custom.receiverName || "Special Someone";
  const templateName = custom.templateName || order?.template_id || "Personalized Website";
  const price = custom.price || "₹99";
  const isCompleted = custom.status === "completed";
  const dateStr = order?.created_at
    ? new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const targetUrl = liveUrl || "https://codewithabby-portfolio.vercel.app/templates";

  const renderReceiptToCanvas = (targetCanvas, forDownload = false) => {
    return new Promise(async (resolve) => {
      const W = forDownload ? 1080 : 540;
      const H = forDownload ? 1350 : 675;
      const s = W / 1080;

      targetCanvas.width = W;
      targetCanvas.height = H;
      const ctx = targetCanvas.getContext("2d");

      // Soft warm cream-rose gradient background
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, "#FFF8F6");
      bg.addColorStop(0.5, "#FFF0F3");
      bg.addColorStop(1, "#FFE4EC");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Main white receipt card
      const pad = 64 * s;
      const cardX = pad;
      const cardY = 70 * s;
      const cardW = W - pad * 2;
      const cardH = H - 140 * s;

      ctx.save();
      ctx.shadowColor = "rgba(158, 16, 48, 0.12)";
      ctx.shadowBlur = 40 * s;
      ctx.shadowOffsetY = 18 * s;
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, cardH, 40 * s);
      ctx.fill();
      ctx.restore();

      // Top crimson accent bar inside card
      const headerH = 210 * s;
      const hdrGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + headerH);
      hdrGrad.addColorStop(0, "#9E1030");
      hdrGrad.addColorStop(1, "#E11D48");
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, cardW, headerH, [40 * s, 40 * s, 0, 0]);
      ctx.fillStyle = hdrGrad;
      ctx.fill();
      ctx.restore();

      // Brand Header
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.font = `700 ${20 * s}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText("OFFICIAL DIGITAL GIFT PASS & RECEIPT", W / 2, cardY + 62 * s);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = `700 ${48 * s}px "Playfair Display", Georgia, serif`;
      ctx.fillText("CodeWithAbby Studio", W / 2, cardY + 125 * s);

      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.font = `600 ${22 * s}px monospace`;
      ctx.fillText(`ORDER #${orderId}`, W / 2, cardY + 172 * s);

      // Status Pill
      const pillW = 240 * s;
      const pillH = 48 * s;
      const pillY = cardY + headerH + 36 * s;
      ctx.fillStyle = isCompleted ? "#ECFDF5" : "#FFFBEB";
      ctx.beginPath();
      ctx.roundRect(W / 2 - pillW / 2, pillY, pillW, pillH, 24 * s);
      ctx.fill();
      ctx.strokeStyle = isCompleted ? "#A7F3D0" : "#FDE68A";
      ctx.lineWidth = 2 * s;
      ctx.stroke();

      ctx.fillStyle = isCompleted ? "#047857" : "#B45309";
      ctx.font = `700 ${20 * s}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(isCompleted ? "✓ PAID & DELIVERED" : "⏳ ORDER CONFIRMED", W / 2, pillY + 31 * s);

      // Details Rows
      const leftX = cardX + 64 * s;
      const rightX = cardX + cardW - 64 * s;
      let rowY = pillY + 100 * s;
      const rowGap = 72 * s;

      const rows = [
        ["Customer (From)", customerName],
        ["Recipient (For)", receiverName],
        ["Template", templateName],
        ["Order Date", dateStr],
        ["Total Amount", price]
      ];

      rows.forEach(([label, val], idx) => {
        ctx.textAlign = "left";
        ctx.fillStyle = "#64748B";
        ctx.font = `600 ${22 * s}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(label, leftX, rowY);

        ctx.textAlign = "right";
        ctx.fillStyle = idx === rows.length - 1 ? "#9E1030" : "#0F172A";
        ctx.font = `700 ${idx === rows.length - 1 ? 30 * s : 24 * s}px "Plus Jakarta Sans", sans-serif`;
        const truncated = String(val).length > 26 ? String(val).slice(0, 25) + "…" : String(val);
        ctx.fillText(truncated, rightX, rowY);

        // Divider
        ctx.strokeStyle = "#F1F5F9";
        ctx.lineWidth = 2 * s;
        ctx.beginPath();
        ctx.moveTo(leftX, rowY + 24 * s);
        ctx.lineTo(rightX, rowY + 24 * s);
        ctx.stroke();

        rowY += rowGap;
      });

      // QR Code Box at Bottom
      const qrSize = 210 * s;
      const qrY = rowY + 24 * s;
      const qrDataUri = await QRCode.toDataURL(targetUrl, {
        errorCorrectionLevel: "M",
        margin: 1,
        width: Math.round(qrSize),
        color: { dark: "#9E1030", light: "#FFFFFF" }
      });
      const qrImg = new Image();
      await new Promise((r) => {
        qrImg.onload = r;
        qrImg.src = qrDataUri;
      });

      // QR background frame
      ctx.fillStyle = "#FFF5F7";
      ctx.beginPath();
      ctx.roundRect(leftX, qrY, cardW - 128 * s, qrSize + 28 * s, 24 * s);
      ctx.fill();

      ctx.drawImage(qrImg, leftX + 18 * s, qrY + 14 * s, qrSize, qrSize);

      ctx.textAlign = "left";
      ctx.fillStyle = "#9E1030";
      ctx.font = `700 ${24 * s}px "Playfair Display", Georgia, serif`;
      ctx.fillText("Scan to Open Surprise", leftX + qrSize + 44 * s, qrY + 75 * s);

      ctx.fillStyle = "#475569";
      ctx.font = `500 ${19 * s}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(
        liveUrl ? liveUrl.replace(/^https?:\/\//, "").slice(0, 32) : "CodeWithAbby Portfolio",
        leftX + qrSize + 44 * s,
        qrY + 115 * s
      );

      ctx.fillStyle = "#94A3B8";
      ctx.font = `600 ${17 * s}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText("Thank you for choosing CodeWithAbby ❤️", leftX + qrSize + 44 * s, qrY + 158 * s);

      resolve(targetCanvas.toDataURL("image/png"));
    });
  };

  useEffect(() => {
    let active = true;
    const offscreen = document.createElement("canvas");
    renderReceiptToCanvas(offscreen, false).then((uri) => {
      if (active) setPreviewSrc(uri);
    });
    return () => {
      active = false;
    };
  }, [order, liveUrl]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const dlCanvas = canvasRef.current || document.createElement("canvas");
      const dataUrl = await renderReceiptToCanvas(dlCanvas, true);
      const a = document.createElement("a");
      a.download = `CodeWithAbby-Receipt-${orderId}.png`;
      a.href = dataUrl;
      a.click();
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyImage = async () => {
    try {
      const dlCanvas = document.createElement("canvas");
      const dataUrl = await renderReceiptToCanvas(dlCanvas, true);
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Copy not supported in this browser; please use Download PNG!");
    }
  };

  const handleComboShare = async () => {
    const dlCanvas = document.createElement("canvas");
    const dataUrl = await renderReceiptToCanvas(dlCanvas, true);
    const messageText = `Hey ${customerName}! 🎉\n\nHere is your official CodeWithAbby Order Receipt (#${orderId}) for ${receiverName}'s surprise website (${templateName}).\n\n${
      liveUrl ? `🔗 Live Surprise Link:\n${liveUrl}\n\n` : ""
    }Thank you for your order! ❤️✨`;

    try {
      if (navigator.share && navigator.canShare) {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const file = new File([blob], `CodeWithAbby-Receipt-${orderId}.png`, { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `CodeWithAbby Receipt #${orderId}`,
            text: messageText,
            files: [file]
          });
          return;
        }
      }
    } catch (e) {}

    // Desktop fallback: download PNG + open WhatsApp with receipt text
    const a = document.createElement("a");
    a.download = `CodeWithAbby-Receipt-${orderId}.png`;
    a.href = dataUrl;
    a.click();

    const phone = (custom.customerPhone || "").replace(/[^0-9]/g, "");
    const waUrl = phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(messageText)}`
      : `https://api.whatsapp.com/send?text=${encodeURIComponent(messageText)}`;
    window.open(waUrl, "_blank");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white max-w-md w-full rounded-3xl p-5 shadow-2xl border border-rose-100 relative my-auto">
        <canvas ref={canvasRef} className="hidden" />

        <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-rose-50 text-[#9E1030] flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-base font-bold text-gray-900 leading-tight">
                Branded Order Receipt
              </h3>
              <p className="text-xs text-gray-500">Order #{orderId} • {price}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 text-gray-400 hover:text-gray-700 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-2xl overflow-hidden bg-rose-50/40 border border-rose-100 p-2 mb-4 flex items-center justify-center min-h-[260px]">
          {previewSrc ? (
            <img src={previewSrc} alt="Order Receipt Preview" className="max-h-[420px] w-auto rounded-xl shadow-md" />
          ) : (
            <div className="text-xs text-gray-400">Generating receipt...</div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 mb-2.5">
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="py-2.5 px-3 rounded-xl bg-[#9E1030] hover:bg-[#7F0B25] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {downloading ? "Saving..." : "Download PNG"}
          </button>
          <button
            type="button"
            onClick={handleCopyImage}
            className="py-2.5 px-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            {copied ? "Copied!" : "Copy Image"}
          </button>
        </div>

        <button
          type="button"
          onClick={handleComboShare}
          className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          <Share2 className="w-4 h-4" /> Send Receipt + Link on WhatsApp
        </button>
      </div>
    </div>
  );
}
