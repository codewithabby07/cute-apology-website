import React, { useState, useEffect, useMemo, useRef } from "react";
import { platformApi } from "../../lib/supabase.js";
import { getAllTemplates, getTemplate } from "../../registry/index.js";
import { codeWithAbbyLogo } from "../../logoData.js";
import { templateThumbnails } from "../../templateThumbnails.js";
import QrCardModal from "./QrCardModal.jsx";
import OrderReceiptModal from "./OrderReceiptModal.jsx";
import AnalyticsPanel from "./AnalyticsPanel.jsx";
import PaymentsLeadsPanel from "./PaymentsLeadsPanel.jsx";
import ReferralCodesPanel from "./ReferralCodesPanel.jsx";
import { LINK_COLOR_THEMES, LINK_FONT_PRESETS } from "../../lib/linkThemes.js";
import { uploadImageSmart, uploadAudioSmart, checkStorageCdnStatus } from "../../lib/mediaStorage.js";
import { computeLeadPriority, buildFollowUpMessage } from "../../lib/leadIntelligence.js";
import {
  Link as LinkIcon,
  Copy,
  Check,
  ExternalLink,
  Plus,
  Search,
  Filter,
  Trash2,
  Edit2,
  Power,
  Layers,
  Eye,
  LogOut,
  Sparkles,
  Heart,
  Globe,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronDown,
  QrCode,
  Share2,
  Upload,
  Image as ImageIcon,
  X,
  Inbox,
  Download,
  ZoomIn,
  Phone,
  Clock,
  MessageSquare,
  FileText,
  Bell,
  BellRing,
  Smartphone,
  Volume2,
  VolumeX,
  Mic,
  ArrowLeft,
  Music,
  ChevronUp,
  Play,
  Pause,
  Globe2,
  Sun,
  Moon,
  Receipt,
  Palette,
  Menu,
  BarChart3,
  Settings,
  Database,
  CreditCard,
  Ticket
} from "lucide-react";

/**
 * Client-side high performance image compressor & Base64 encoder
 * Keeps images lightweight (~50KB) while maintaining crisp resolution.
 */
function resizeImageToBase64(file, maxWidth = 800, maxHeight = 800, quality = 0.8) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve("");
    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      const img = new window.Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error("Failed to load image file."));
      img.src = readerEvent.target.result;
    };
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}

function ImageUploadField({ label, value, onChange, required }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setIsProcessing(true);
    try {
      const res = await uploadImageSmart(file);
      onChange(res.url);
    } catch (err) {
      console.error("Error processing image:", err);
      alert("Could not process image. Please try another file.");
    } finally {
      setIsProcessing(false);
      if (e.target) e.target.value = "";
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-xs font-semibold text-gray-700">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => {
              if (fileInputRef.current) fileInputRef.current.value = "";
              onChange("");
            }}
            className="text-[11px] text-red-600 hover:text-red-700 flex items-center gap-1 font-medium cursor-pointer"
          >
            <X className="w-3 h-3" /> Remove Photo
          </button>
        )}
      </div>

      {value ? (
        <div className="flex items-center gap-3 p-3 bg-white rounded-2xl border border-gray-200 shadow-2xs">
          <div className="w-16 h-16 rounded-xl overflow-hidden border border-gray-200 bg-gray-50 shrink-0">
            <img src={value} alt="Preview" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-gray-800 truncate">Photo Attached & Ready ✨</p>
            <p className="text-[11px] text-gray-500">Auto-compressed for fast website loading</p>
            <button
              type="button"
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
              className="mt-1 text-xs text-[#d84b5a] hover:underline font-semibold cursor-pointer block"
            >
              Replace Photo
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current && fileInputRef.current.click()}
          className="cursor-pointer border-2 border-dashed border-gray-300 hover:border-[#EE95BB] hover:bg-[#fff9f9] rounded-2xl p-4 text-center transition group"
        >
          <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-gray-100 group-hover:bg-red-50 text-gray-400 group-hover:text-[#d84b5a] flex items-center justify-center transition">
            {isProcessing ? (
              <span className="w-4 h-4 border-2 border-gray-300 border-t-[#d84b5a] rounded-full animate-spin"></span>
            ) : (
              <Upload className="w-5 h-5" />
            )}
          </div>
          <p className="text-xs font-semibold text-gray-700">
            {isProcessing ? "Optimizing photo..." : "Click or drag photo here to upload"}
          </p>
          <p className="text-[10px] text-gray-400 mt-0.5">JPG, PNG, WebP (Auto-optimized for website)</p>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}

/**
 * Audio / Voice Note Upload Field (Option 1)
 */
function AudioUploadField({ label, value, onChange, required = false }) {
  const fileInputRef = useRef(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setIsProcessing(true);
    try {
      const res = await uploadAudioSmart(file);
      onChange(res.url);
    } catch (err) {
      alert("Could not read audio file.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-xs font-semibold text-gray-700 flex items-center gap-1.5">
          <Mic className="w-3.5 h-3.5 text-[#d84b5a]" />
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="text-[11px] text-red-600 hover:text-red-700 flex items-center gap-1 font-medium cursor-pointer"
          >
            <X className="w-3 h-3" /> Remove Audio
          </button>
        )}
      </div>

      {value ? (
        <div className="p-3 bg-white rounded-2xl border border-pink-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
              <Music className="w-3.5 h-3.5 text-[#d84b5a]" /> Voice Note / Audio Attached
            </span>
            <button
              type="button"
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
              className="text-xs text-[#d84b5a] hover:underline font-semibold cursor-pointer"
            >
              Replace
            </button>
          </div>
          <audio controls src={value} className="w-full h-8" />
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current && fileInputRef.current.click()}
          className="cursor-pointer border-2 border-dashed border-gray-300 hover:border-[#EE95BB] hover:bg-[#fff9f9] rounded-2xl p-4 text-center transition group"
        >
          <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-gray-100 group-hover:bg-red-50 text-gray-400 group-hover:text-[#d84b5a] flex items-center justify-center transition">
            {isProcessing ? (
              <span className="w-4 h-4 border-2 border-gray-300 border-t-[#d84b5a] rounded-full animate-spin"></span>
            ) : (
              <Mic className="w-5 h-5" />
            )}
          </div>
          <p className="text-xs font-semibold text-gray-700">
            {isProcessing ? "Uploading audio..." : "Upload Voice Note or Custom Song (MP3 / WAV / M4A)"}
          </p>
          <p className="text-[10px] text-gray-400 mt-0.5">Plays when the client opens their personalized letter</p>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}

export default function AdminDashboard({ session, onLogout }) {
  const [links, setLinks] = useState(() => platformApi.getCachedLinksSync());
  const [loading, setLoading] = useState(() => platformApi.getCachedLinksSync().length === 0);
  const [activeTab, setActiveTab] = useState("links"); // "orders" | "links" | "create" | "templates" | "analytics" | "settings"
  const [menuOpen, setMenuOpen] = useState(false);
  const [cdnStatus, setCdnStatus] = useState({ ready: false, reason: "Checking..." });

  useEffect(() => {
    checkStorageCdnStatus().then(setCdnStatus).catch(() => {});
  }, []);

  // In-App Template Viewer (prevents hardware Back button from exiting the PWA)
  const [inAppPreview, setInAppPreview] = useState(null); // { url, title } | null

  const openInAppPreview = (url, title = "Template Preview") => {
    if (!url) return;
    setInAppPreview({ url, title });
    if (typeof window !== "undefined") {
      try {
        window.history.pushState({ abbyPreview: true }, "");
      } catch (e) {}
    }
  };

  const closeInAppPreview = () => {
    setInAppPreview(null);
    if (typeof window !== "undefined" && window.history.state && window.history.state.abbyPreview) {
      try {
        window.history.back();
      } catch (e) {}
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      setInAppPreview((prev) => (prev ? null : prev));
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Templates
  const templates = useMemo(() => getAllTemplates(), []);

  // Filter & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  // Single selected template for tab view (shows "all" or ONE template's links at a time)
  const [currentViewTemplate, setCurrentViewTemplate] = useState("all");
  const [templateDropdownOpen, setTemplateDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setTemplateDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Creation Form State
  const [selectedTemplate, setSelectedTemplate] = useState("birthday-wish");
  const [customSlug, setCustomSlug] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createdLinkResult, setCreatedLinkResult] = useState(null);
  const [copiedSlug, setCopiedSlug] = useState("");

  // Dynamic template fields for create form
  const [dynamicFormData, setDynamicFormData] = useState({});

  const activeTemplateObj = useMemo(() => {
    return getTemplate(selectedTemplate);
  }, [selectedTemplate]);

  useEffect(() => {
    if (activeTemplateObj && activeTemplateObj.defaultData) {
      setDynamicFormData({ ...activeTemplateObj.defaultData });
    } else {
      setDynamicFormData({ senderName: "", receiverName: "" });
    }
  }, [selectedTemplate, activeTemplateObj]);

  const handleDynamicFieldChange = (key, val) => {
    setDynamicFormData((prev) => ({ ...prev, [key]: val }));
  };

  // QR Code Modal State
  const [qrModalLink, setQrModalLink] = useState(null);
  const [receiptOrder, setReceiptOrder] = useState(null); // { order, liveUrl } | null
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.__setQrModalLink = setQrModalLink;
    }
  }, []);

  // Edit Modal State
  const [editingLink, setEditingLink] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete Confirmation Modal State
  const [deletingLink, setDeletingLink] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Client Orders State
  const [orders, setOrders] = useState(() => platformApi.getCachedOrdersSync());
  const [ordersLoading, setOrdersLoading] = useState(() => platformApi.getCachedOrdersSync().length === 0);
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [orderSortMode, setOrderSortMode] = useState("latest"); // "latest" | "priority"
  const [orderSearchQuery, setOrderSearchQuery] = useState("");
  const [selectedPhotoModal, setSelectedPhotoModal] = useState(null);
  const [expandedOrderIds, setExpandedOrderIds] = useState(new Set());
  const [expandedLetterIds, setExpandedLetterIds] = useState(new Set());

  // Custom Domain / URL Prefix Option (Option 6: Editable domain prefix without buying domains)
  const [customDomainPrefix, setCustomDomainPrefix] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("abby_custom_domain_prefix") || "";
    }
    return "";
  });

  // Apple iOS 18 Glassmorphism Light / Dark Mode
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("abby_admin_dark_mode") === "true";
    }
    return false;
  });

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        localStorage.setItem("abby_admin_dark_mode", String(next));
      }
      return next;
    });
  };

  const toggleOrderExpand = async (id) => {
    const willExpand = !expandedOrderIds.has(id);
    setExpandedOrderIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    if (willExpand) {
      const full = await platformApi.getRecordById(id);
      if (full) {
        setOrders((prev) => prev.map((o) => (o.id === id ? full : o)));
      }
    }
  };

  const toggleLetterExpand = (id) => {
    setExpandedLetterIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // PWA Install Prompt State
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);
  const [isAppInstalled, setIsAppInstalled] = useState(() => {
    if (typeof window === "undefined") return false;
    if (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) return true;
    if (window.navigator && window.navigator.standalone) return true;
    return localStorage.getItem("abby_admin_app_installed") === "true";
  });
  const [showInstallGuideModal, setShowInstallGuideModal] = useState(false);

  // Audio & Notification State
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notifPermission, setNotifPermission] = useState(() =>
    typeof window !== "undefined" && "Notification" in window ? Notification.permission : "default"
  );
  const [latestNewOrderAlert, setLatestNewOrderAlert] = useState(null);
  
  // Persist known orders in localStorage so reopening app does NOT re-alert old orders
  const knownOrderIdsRef = useRef(
    (() => {
      try {
        const raw = typeof window !== "undefined" ? localStorage.getItem("cwa_admin_known_orders_v2") : null;
        return raw ? new Set(JSON.parse(raw)) : new Set();
      } catch (e) {
        return new Set();
      }
    })()
  );
  const initialLoadDoneRef = useRef(false);

  const saveKnownOrders = (idSet) => {
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem("cwa_admin_known_orders_v2", JSON.stringify(Array.from(idSet)));
      }
    } catch (e) {}
  };

  // Helper to trigger alert for a new order
  const triggerOrderAlert = (order) => {
    const custom = order.custom_data || {};
    const cName = custom.customerName || "Client";
    const tName = custom.templateName || "Personalized Website";
    const rName = custom.receiverName || "Special Someone";
    const ordId = custom.orderId || order.slug.replace("order-", "").toUpperCase();

    if (soundEnabled) {
      playOrderChime();
    }

    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
      try {
        if (navigator.serviceWorker?.controller) {
          navigator.serviceWorker.ready.then((reg) => {
            reg.showNotification(`New Order • #${ordId}`, {
              body: `${cName} ordered ${tName} for ${rName}`,
              icon: "/icon-192.png",
              badge: "/icon-192.png",
              vibrate: [200, 80, 200],
              requireInteraction: true,
              tag: order.id
            });
          });
        } else {
          new Notification(`New Order • #${ordId}`, {
            body: `${cName} ordered ${tName} for ${rName}`,
            icon: "/icon-192.png"
          });
        }
      } catch (err) {
        console.error(err);
      }
    }

    setLatestNewOrderAlert({
      orderId: ordId,
      clientName: cName,
      tplName: tName,
      receiverName: rName
    });
  };

  // Play pleasant notification bell chime using Web Audio API
  const playOrderChime = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        ctx.resume();
      }
      const now = ctx.currentTime;
      const pitches = [698.46, 880.00, 1046.50, 1318.51];
      pitches.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.1);
        gain.gain.setValueAtTime(0, now + i * 0.1);
        gain.gain.linearRampToValueAtTime(0.3, now + i * 0.1 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.1 + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 0.6);
      });
    } catch (e) {
      console.log("AudioContext chime notice:", e);
    }
  };

  const VAPID_PUBLIC_KEY = "BHbSms9SfpZlRs6UI7xPNkkmhcczFmQHZqX-iwp8vzv1VAiR67G1HK8lE25Lwvm3Inwg2nAvTd5N4ONipDzipM4";

  const urlBase64ToUint8Array = (base64String) => {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  };

  const subscribeToWebPush = async (reg) => {
    try {
      if (!reg || !reg.pushManager) return;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
        });
      }
      if (sub) {
        await platformApi.savePushSubscription(sub.toJSON());
      }
    } catch (e) {
      console.log("Web Push subscribe notice:", e);
    }
  };

  // Request browser notification permission
  const requestNotificationPermission = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      alert("Browser notifications are not supported on this browser.");
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setNotifPermission(perm);
      if (perm === "granted") {
        playOrderChime();
        if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
          navigator.serviceWorker.ready.then(async (reg) => {
            await subscribeToWebPush(reg);
            reg.showNotification("🔔 Order Notifications Active!", {
              body: "CodeWithAbby Admin will now alert you instantly whenever a client places a new order — even when the app is closed!",
              icon: "/icon-192.png",
              badge: "/icon-192.png"
            });

            // Register background sync & periodic background sync if supported
            try {
              if ("periodicSync" in reg) {
                const status = await navigator.permissions.query({ name: "periodic-background-sync" });
                if (status.state === "granted") {
                  await reg.periodicSync.register("check-orders", {
                    minInterval: 12 * 60 * 1000
                  });
                }
              }
              if ("sync" in reg) {
                await reg.sync.register("check-orders");
              }
            } catch (e) {}
          });
        } else {
          new Notification("🔔 Order Notifications Active!", {
            body: "CodeWithAbby Admin will now alert you instantly whenever a client places a new order!",
            icon: "/icon-192.png"
          });
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Listen to PWA install prompt & appinstalled event
  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    const handleAppInstalled = () => {
      setIsAppInstalled(true);
      if (typeof window !== "undefined") {
        localStorage.setItem("abby_admin_app_installed", "true");
      }
      setDeferredInstallPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    if (
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      (window.navigator && window.navigator.standalone)
    ) {
      setIsAppInstalled(true);
      if (typeof window !== "undefined") {
        localStorage.setItem("abby_admin_app_installed", "true");
      }
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallAppClick = async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsAppInstalled(true);
        if (typeof window !== "undefined") {
          localStorage.setItem("abby_admin_app_installed", "true");
        }
        setDeferredInstallPrompt(null);
      }
    } else {
      setShowInstallGuideModal(true);
    }
  };

  const handleDismissInstallModal = () => {
    setShowInstallGuideModal(false);
    setIsAppInstalled(true);
    if (typeof window !== "undefined") {
      localStorage.setItem("abby_admin_app_installed", "true");
    }
  };

  // Load links and client orders from Supabase
  const refreshLinks = async () => {
    try {
      if (links.length === 0) setLoading(true);
      const data = await platformApi.listAllLinks();
      setLinks(data || []);
      setLoading(false);
    } catch (err) {
      console.error("Error loading links:", err);
      setLoading(false);
    }
  };

  const refreshOrders = async (silent = false) => {
    try {
      if (!silent && orders.length === 0) setOrdersLoading(true);
      const data = await platformApi.listAllOrders();
      const currentList = data || [];

      // Check if new orders arrived after initial load
      if (initialLoadDoneRef.current) {
        const brandNew = currentList.filter((o) => !knownOrderIdsRef.current.has(o.id));
        if (brandNew.length > 0) {
          triggerOrderAlert(brandNew[0]);
        }
      }

      currentList.forEach((o) => knownOrderIdsRef.current.add(o.id));
      saveKnownOrders(knownOrderIdsRef.current);
      initialLoadDoneRef.current = true;
      setOrders(currentList);
      if (!silent) setOrdersLoading(false);
    } catch (err) {
      console.error("Error loading orders:", err);
      if (!silent) setOrdersLoading(false);
    }
  };

  useEffect(() => {
    refreshLinks();
    refreshOrders(false);

    // Instant Realtime Subscription for incoming client orders
    const unsubscribeOrders = platformApi.subscribeToOrders((newOrder) => {
      if (!knownOrderIdsRef.current.has(newOrder.id)) {
        knownOrderIdsRef.current.add(newOrder.id);
        saveKnownOrders(knownOrderIdsRef.current);
        triggerOrderAlert(newOrder);
        setOrders((prev) => [newOrder, ...prev.filter((o) => o.id !== newOrder.id)]);
      }
    });

    // Auto-poll orders every 10 seconds as reliable heartbeat
    const interval = setInterval(() => {
      refreshOrders(true);
    }, 10000);

    // ── SW Message listener: receive NEW_ORDER from background Service Worker ──
    // This fires even when the tab is in background (not visible)
    const handleSWMessage = (event) => {
      if (event.data?.type === "NEW_ORDER") {
        const dbId = event.data.dbId;
        if (dbId && !knownOrderIdsRef.current.has(dbId)) {
          // Fetch the full order from Supabase and trigger alert
          refreshOrders(false);
        }
      }
    };
    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("message", handleSWMessage);

      // Tell SW the latest known order ID so it doesn't re-alert old orders
      navigator.serviceWorker.ready.then((reg) => {
        const knownArr = Array.from(knownOrderIdsRef.current);
        if (knownArr.length > 0 && reg.active) {
          reg.active.postMessage({
            type: "SET_LAST_ORDER_ID",
            id: knownArr[knownArr.length - 1]
          });
          reg.active.postMessage({ type: "START_POLLING" });
        }
        if (typeof Notification !== "undefined" && Notification.permission === "granted") {
          subscribeToWebPush(reg);
        }
      }).catch(() => {});

      // Register periodic background sync if supported (Chrome 80+)
      navigator.serviceWorker.ready.then(async (reg) => {
        try {
          if ("periodicSync" in reg) {
            const perm = await navigator.permissions.query({ name: "periodic-background-sync" });
            if (perm.state === "granted") {
              await reg.periodicSync.register("check-orders", { minInterval: 15 * 60 * 1000 });
            }
          }
        } catch (_) {}
      }).catch(() => {});
    }

    return () => {
      unsubscribeOrders();
      clearInterval(interval);
      if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
        navigator.serviceWorker.removeEventListener("message", handleSWMessage);
      }
    };
  }, [soundEnabled]);

  const handleGenerateFromOrder = async (order) => {
    let fullOrder = order;
    if (!order.custom_data?.customization && !order.custom_data?.photos && order.id) {
      const fetched = await platformApi.getRecordById(order.id);
      if (fetched) fullOrder = fetched;
    }
    const custom = fullOrder.custom_data || {};
    const tplId = fullOrder.template_id || custom.templateId || "birthday-wish";
    const customization = custom.customization || {};
    const photos = custom.photos || [];

    const mappedPhotos = {};
    for (let i = 0; i < 14; i++) {
      const key = `photo${i + 1}`;
      mappedPhotos[key] = (photos[i] && photos[i].dataUrl) ? photos[i].dataUrl : (customization[key] || "");
    }

    setSelectedTemplate(tplId);
    setDynamicFormData({
      ...customization,
      ...mappedPhotos,
      receiverName: fullOrder.receiver_name || customization.receiverName || "",
      senderName: fullOrder.sender_name || customization.senderName || "",
      photo: (photos.length > 0 && photos[0].dataUrl) ? photos[0].dataUrl : (customization.photo || ""),
      photo2: (photos.length > 1 && photos[1].dataUrl) ? photos[1].dataUrl : (customization.photo2 || ""),
      photo3: (photos.length > 2 && photos[2].dataUrl) ? photos[2].dataUrl : (customization.photo3 || "")
    });

    const cleanRec = (fullOrder.receiver_name || "surprise").toLowerCase().replace(/[^a-z0-9]/g, "");
    setCustomSlug(`${cleanRec}-${Date.now().toString().slice(-4)}`);

    setActiveTab("create");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleOrderStatus = async (order, newStatus) => {
    try {
      await platformApi.updateOrderStatus(order.id, newStatus);
      await refreshOrders();
    } catch (e) {
      console.error("Error updating order status:", e);
    }
  };

  const handleDeleteOrder = async (order) => {
    const orderId = order.custom_data?.orderId || order.slug;
    if (!confirm(`Are you sure you want to delete order #${orderId}?`)) return;
    try {
      await platformApi.deleteLink(order.id);
      await refreshOrders();
    } catch (e) {
      console.error("Error deleting order:", e);
    }
  };

  // Top Metrics (Simple & Clean: Total Templates, Orders, Total Links, Active, Views)
  const metrics = useMemo(() => {
    const totalTemplates = templates.length;
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(
      (o) => o.custom_data?.status === "pending" || !o.custom_data?.status
    ).length;
    const totalLinks = links.length;
    const activeLinks = links.filter((l) => l.is_active).length;
    const inactiveLinks = totalLinks - activeLinks;
    const totalViews = links.reduce((acc, curr) => acc + (curr.views_count || 0), 0);
    return {
      totalTemplates,
      totalOrders,
      pendingOrders,
      totalLinks,
      activeLinks,
      inactiveLinks,
      totalViews
    };
  }, [templates, links, orders]);

  // Filtered & optionally Priority-Sorted client orders
  const filteredOrders = useMemo(() => {
    const q = orderSearchQuery.toLowerCase().trim();
    const list = orders.filter((ord) => {
      const custom = ord.custom_data || {};
      const status = custom.status || "pending";
      const matchStatus =
        orderStatusFilter === "all" || status === orderStatusFilter;
      if (!matchStatus) return false;

      const orderId = (custom.orderId || ord.slug || "").toLowerCase();
      const customer = (ord.sender_name || custom.customerName || "").toLowerCase();
      const receiver = (ord.receiver_name || custom.receiverName || "").toLowerCase();
      const tplName = (custom.templateName || ord.template_id || "").toLowerCase();

      return (
        !q ||
        orderId.includes(q) ||
        customer.includes(q) ||
        receiver.includes(q) ||
        tplName.includes(q)
      );
    });
    if (orderSortMode === "priority") {
      return [...list].sort((a, b) => computeLeadPriority(b).score - computeLeadPriority(a).score);
    }
    return list;
  }, [orders, orderStatusFilter, orderSearchQuery, orderSortMode]);

  // Filter links for ONLY the currently selected template tab
  const currentTemplateLinks = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return links.filter((item) => {
      // Must match the currently selected template tab or "all"
      const matchTemplate = currentViewTemplate === "all" || item.template_id === currentViewTemplate;
      if (!matchTemplate) return false;

      const matchSearch =
        !q ||
        item.slug.toLowerCase().includes(q) ||
        (item.sender_name && item.sender_name.toLowerCase().includes(q)) ||
        (item.receiver_name && item.receiver_name.toLowerCase().includes(q));

      const matchStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && item.is_active) ||
        (statusFilter === "inactive" && !item.is_active);

      return matchSearch && matchStatus;
    });
  }, [links, currentViewTemplate, searchQuery, statusFilter]);

  // Helper to construct short clean link URL
  const getShareableUrl = (linkItem) => {
    if (!linkItem) return "";
    if (linkItem.url) return linkItem.url;
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://blissful-fermi-sigma.vercel.app";
    return linkItem.slug ? `${origin}/p/${linkItem.slug}` : origin;
  };

  const handleCopy = (linkItem) => {
    const url = getShareableUrl(linkItem);
    navigator.clipboard.writeText(url);
    setCopiedSlug(linkItem.slug);
    setTimeout(() => setCopiedSlug(""), 2000);
  };

  const handleWhatsAppShare = (linkItem) => {
    const url = getShareableUrl(linkItem);
    const receiver = linkItem.receiver_name || "Special Someone";
    const text = encodeURIComponent(
      `Hey ${receiver}! Someone made a special personalized surprise website for you ❤️✨\n\nTap here to open your surprise:\n${url}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
  };

  // Handle Create Link
  const handleCreateLink = async (e) => {
    e.preventDefault();
    setCreateError("");

    const sender =
      dynamicFormData.senderName ||
      dynamicFormData.directorName ||
      "Sender";
    const receiver =
      dynamicFormData.receiverName ||
      dynamicFormData.starName ||
      dynamicFormData.birthdayPersonName ||
      "Recipient";

    if (!receiver.trim()) {
      setCreateError("Please enter recipient name.");
      return;
    }

    setCreating(true);
    try {
      const slugToUse = customSlug.trim() || undefined;
      const result = await platformApi.createPersonalizedLink({
        customSlug: slugToUse,
        senderName: sender.trim(),
        receiverName: receiver.trim(),
        templateId: selectedTemplate,
        customData: dynamicFormData
      });

      setCreatedLinkResult(result);
      setCustomSlug("");
      // Reset form fields (including uploaded photos) so next template doesn't inherit this photo
      const freshTpl = getTemplate(selectedTemplate);
      if (freshTpl && freshTpl.defaultData) {
        setDynamicFormData({ ...freshTpl.defaultData });
      } else {
        setDynamicFormData({ senderName: "", receiverName: "" });
      }
      await refreshLinks();
    } catch (err) {
      console.error("Failed to generate link:", err);
      setCreateError(err.message || "Could not generate link. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  // Handle Edit Link
  const handleOpenEdit = async (link) => {
    setEditingLink(link);
    setEditFormData({
      sender_name: link.sender_name || "",
      receiver_name: link.receiver_name || "",
      ...(link.custom_data || {})
    });
    if (link.id) {
      const full = await platformApi.getRecordById(link.id);
      if (full) {
        setEditingLink(full);
        setEditFormData({
          sender_name: full.sender_name || "",
          receiver_name: full.receiver_name || "",
          ...(full.custom_data || {})
        });
      }
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingLink) return;

    setSavingEdit(true);
    try {
      await platformApi.updateLink(editingLink.id, {
        sender_name: editFormData.sender_name || editFormData.senderName || "Sender",
        receiver_name: editFormData.receiver_name || editFormData.receiverName || "Receiver",
        custom_data: editFormData
      });

      setEditingLink(null);
      await refreshLinks();
    } catch (err) {
      console.error("Error updating link:", err);
      alert("Failed to update link. Try again.");
    } finally {
      setSavingEdit(false);
    }
  };

  // Handle Toggle Active / Pause Status (optimistic UI)
  const handleToggleActive = async (link) => {
    const nextActive = !link.is_active;
    setLinks((prev) => prev.map((l) => (l.id === link.id ? { ...l, is_active: nextActive } : l)));
    try {
      await platformApi.updateLink(link.id, {
        is_active: nextActive
      });
      await refreshLinks();
    } catch (err) {
      console.error("Error toggling link status:", err);
      setLinks((prev) => prev.map((l) => (l.id === link.id ? { ...l, is_active: !nextActive } : l)));
    }
  };

  // Handle Delete Link
  const handleDeleteConfirm = async () => {
    if (!deletingLink) return;
    setDeleting(true);
    try {
      await platformApi.deleteLink(deletingLink.id);
      setDeletingLink(null);
      await refreshLinks();
    } catch (err) {
      console.error("Error deleting link:", err);
      alert("Failed to delete link.");
    } finally {
      setDeleting(false);
    }
  };

  const selectedViewTemplateObj =
    currentViewTemplate === "all"
      ? { name: "All Templates", id: "all", thumbnailUrl: "/logo.webp" }
      : getTemplate(currentViewTemplate);

  const glassCardStyle = darkMode
    ? {
        backgroundColor: "rgba(255, 255, 255, 0.55)",
        borderColor: "rgba(255, 255, 255, 0.85)",
        backdropFilter: "blur(32px) saturate(180%)",
        WebkitBackdropFilter: "blur(32px) saturate(180%)",
        boxShadow: "0 10px 32px rgba(57, 135, 245, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.95)",
        borderRadius: "24px"
      }
    : {
        backgroundColor: "rgba(255, 255, 255, 0.72)",
        borderColor: "rgba(255, 255, 255, 0.75)",
        backdropFilter: "blur(32px) saturate(180%)",
        WebkitBackdropFilter: "blur(32px) saturate(180%)",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
        borderRadius: "24px"
      };

  const subPanelStyle = darkMode
    ? {
        backgroundColor: "rgba(220, 235, 255, 0.45)",
        borderColor: "rgba(255, 255, 255, 0.85)",
        borderRadius: "16px"
      }
    : {
        backgroundColor: "rgba(255, 255, 255, 0.55)",
        borderColor: "rgba(0, 0, 0, 0.06)",
        borderRadius: "16px"
      };

  const primaryGlowBtnStyle = darkMode
    ? {
        background: "linear-gradient(135deg, #3987F5 0%, #2563eb 100%)",
        color: "#ffffff",
        boxShadow: "0 6px 20px -2px rgba(57, 135, 245, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.35)"
      }
    : {
        background: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
        color: "#ffffff",
        boxShadow: "0 6px 20px -2px rgba(249, 115, 22, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.35)"
      };

  const orangeGlowBtnStyle = primaryGlowBtnStyle;

  return (
    <div
      className={`min-h-screen font-sans pb-16 transition-colors duration-300 ${
        darkMode ? "text-[#17243A]" : "text-gray-900"
      }`}
      style={
        darkMode
          ? {
              backgroundColor: "#EAF3FF",
              backgroundImage:
                "radial-gradient(circle at 12% 0%, rgba(57, 135, 245, 0.16) 0%, transparent 48%), radial-gradient(circle at 88% 12%, rgba(120, 184, 255, 0.25) 0%, transparent 45%), radial-gradient(circle at 50% 100%, #DCEBFF 0%, transparent 55%)"
            }
          : {
              backgroundColor: "#f2f2f7",
              backgroundImage:
                "radial-gradient(circle at 12% 0%, rgba(249, 115, 22, 0.12) 0%, transparent 45%), radial-gradient(circle at 88% 10%, rgba(255, 237, 213, 0.65) 0%, transparent 45%), radial-gradient(circle at 50% 100%, rgba(226, 232, 240, 0.55) 0%, transparent 50%)"
            }
      }
    >
      {/* Apple Liquid Glass Navbar */}
      <header
        className="sticky top-0 z-40 px-4 sm:px-6 py-3 flex items-center justify-between border-b transition-colors"
        style={
          darkMode
            ? {
                backgroundColor: "rgba(234, 243, 255, 0.82)",
                borderColor: "rgba(255, 255, 255, 0.85)",
                backdropFilter: "blur(32px) saturate(180%)",
                WebkitBackdropFilter: "blur(32px) saturate(180%)",
                boxShadow: "0 4px 20px rgba(57, 135, 245, 0.08)"
              }
            : {
                backgroundColor: "rgba(255, 255, 255, 0.72)",
                borderColor: "rgba(255, 255, 255, 0.65)",
                backdropFilter: "blur(32px) saturate(180%)",
                WebkitBackdropFilter: "blur(32px) saturate(180%)",
                boxShadow: "0 4px 20px rgba(0, 0, 0, 0.04)"
              }
        }
      >
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Clean Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            style={{
              backgroundColor: darkMode ? "rgba(57, 135, 245, 0.14)" : "rgba(0, 0, 0, 0.05)",
              borderColor: darkMode ? "rgba(57, 135, 245, 0.25)" : "rgba(0, 0, 0, 0.06)",
              color: darkMode ? "#17243A" : "#111827"
            }}
            className="p-2 rounded-xl border transition cursor-pointer active:scale-95 flex items-center justify-center relative"
            title="Open Navigation Menu"
          >
            <Menu className="w-5 h-5" />
            {metrics.pendingOrders > 0 && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white" />
            )}
          </button>

          <div className="relative">
            <img
              src={codeWithAbbyLogo}
              alt="CodeWithAbby Logo"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-[14px] object-cover shadow-sm"
              style={{
                border: darkMode ? "1px solid rgba(255,255,255,0.85)" : "1px solid rgba(0,0,0,0.06)"
              }}
            />
            <span
              className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500"
              style={{ border: darkMode ? "2px solid #EAF3FF" : "2px solid #ffffff" }}
            />
          </div>
          <div>
            <h1
              className="text-sm sm:text-base font-bold tracking-tight leading-tight"
              style={{ color: darkMode ? "#17243A" : "#111827" }}
            >
              CodeWithAbby
            </h1>
            <p
              className="text-[11px] font-semibold capitalize"
              style={{ color: darkMode ? "#3987F5" : "#ea580c" }}
            >
              {activeTab === "analytics"
                ? "Analytics & Export"
                : activeTab === "payments"
                ? "Payments & Leads CRM"
                : activeTab === "referrals"
                ? "Referral & Promo Codes"
                : activeTab === "settings"
                ? "System & CDN"
                : activeTab === "create"
                ? "Create New Link"
                : activeTab === "orders"
                ? "Client Orders"
                : activeTab === "templates"
                ? "Templates"
                : "Admin Studio"}
            </p>
          </div>
        </div>

        {/* Clean Minimal Right Actions: Theme + Alerts + Logout */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Theme Switcher: Orange Liquid Glass <-> Ice Blue Liquid Glass */}
          <button
            type="button"
            onClick={toggleDarkMode}
            style={{
              backgroundColor: darkMode ? "rgba(57, 135, 245, 0.12)" : "rgba(0, 0, 0, 0.045)",
              borderColor: darkMode ? "rgba(57, 135, 245, 0.25)" : "rgba(0, 0, 0, 0.05)",
              color: darkMode ? "#3987F5" : "#ea580c"
            }}
            className="p-2 rounded-full border transition cursor-pointer active:scale-95 flex items-center justify-center"
            title={darkMode ? "Switch to Orange Liquid Glass" : "Switch to Ice Blue Liquid Glass"}
          >
            {darkMode ? <Sun className="w-4 h-4 text-[#ea580c]" /> : <Sparkles className="w-4 h-4 text-[#3987F5]" />}
          </button>

          {/* Browser Notifications Toggle */}
          <button
            type="button"
            onClick={requestNotificationPermission}
            style={
              notifPermission === "granted"
                ? {
                    backgroundColor: darkMode ? "rgba(16, 185, 129, 0.14)" : "rgba(236, 253, 245, 0.9)",
                    borderColor: darkMode ? "rgba(16, 185, 129, 0.28)" : "#a7f3d0",
                    color: darkMode ? "#059669" : "#047857"
                  }
                : {
                    backgroundColor: darkMode ? "rgba(57, 135, 245, 0.12)" : "rgba(255, 247, 237, 0.95)",
                    borderColor: darkMode ? "rgba(120, 184, 255, 0.4)" : "#fed7aa",
                    color: darkMode ? "#3987F5" : "#c2410c"
                  }
            }
            className="px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold border transition flex items-center gap-1.5 cursor-pointer active:scale-95"
            title={notifPermission === "granted" ? "Order Notifications Active" : "Click to Enable Browser Notifications"}
          >
            {notifPermission === "granted" ? (
              <>
                <Bell className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Alerts On</span>
              </>
            ) : (
              <>
                <BellRing className="w-3.5 h-3.5 animate-bounce" />
                <span className="hidden xs:inline">Enable Alerts</span>
              </>
            )}
          </button>

          {onLogout && (
            <button
              onClick={onLogout}
              style={{
                backgroundColor: darkMode ? "rgba(255, 255, 255, 0.6)" : "rgba(0, 0, 0, 0.04)",
                color: darkMode ? "#64748B" : "#4b5563"
              }}
              className="p-2 rounded-full transition cursor-pointer active:scale-95"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* ============================================================================== */}
      {/* SLIDE-OVER HAMBURGER NAVIGATION DRAWER (ZERO CLUTTER ARCHITECTURE)            */}
      {/* ============================================================================== */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMenuOpen(false)}
          />
          <aside
            className="relative z-10 w-72 max-w-[85vw] h-full p-5 flex flex-col justify-between border-r shadow-2xl overflow-y-auto"
            style={{
              backgroundColor: darkMode ? "rgba(234, 243, 255, 0.96)" : "rgba(255, 255, 255, 0.96)",
              borderColor: darkMode ? "rgba(255, 255, 255, 0.9)" : "#f1dede",
              backdropFilter: "blur(32px)"
            }}
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-black/5">
                <div className="flex items-center gap-2.5">
                  <img src={codeWithAbbyLogo} alt="Logo" className="w-9 h-9 rounded-xl object-cover" />
                  <div>
                    <p className="text-sm font-bold text-gray-900">CodeWithAbby</p>
                    <p className="text-[10px] font-semibold text-gray-500">Studio Menu</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="p-1.5 rounded-full bg-black/5 hover:bg-black/10 text-gray-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="space-y-1.5">
                {[
                  { id: "orders", label: "Client Orders", icon: Inbox, badge: metrics.pendingOrders > 0 ? `${metrics.pendingOrders} New` : `${orders.length}` },
                  { id: "payments", label: "UPI Screenshots & Leads", icon: CreditCard },
                  { id: "referrals", label: "Referral & Promo Codes", icon: Ticket },
                  { id: "links", label: "Manage Links", icon: LinkIcon, badge: `${links.length}` },
                  { id: "create", label: "Create New Link", icon: Plus },
                  { id: "templates", label: "Templates Gallery", icon: Layers, badge: `${templates.length}` },
                  { id: "analytics", label: "Analytics & CSV Export", icon: BarChart3, highlight: true },
                  { id: "settings", label: "System, CDN & Alerts", icon: Settings }
                ].map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMenuOpen(false);
                      }}
                      style={active ? primaryGlowBtnStyle : undefined}
                      className={`w-full px-3.5 py-2.5 rounded-2xl text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                        active
                          ? "shadow-sm"
                          : "text-gray-700 hover:bg-black/5"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </span>
                      {item.badge && (
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            active ? "bg-white/25 text-white" : "bg-black/5 text-gray-600"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-black/5 space-y-2 text-xs">
              <div className="flex items-center justify-between px-2 py-1.5 rounded-xl bg-black/[0.03]">
                <span className="text-gray-600 font-medium flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-emerald-600" /> Media Mode
                </span>
                <span className="text-[10px] font-bold text-emerald-700">
                  {cdnStatus.ready ? "CDN Active" : "Compressed"}
                </span>
              </div>
              {!isAppInstalled && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    handleInstallAppClick();
                  }}
                  style={primaryGlowBtnStyle}
                  className="w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Smartphone className="w-3.5 h-3.5" /> Install Admin App
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* ============================================================================== */}
        {/* APPLE iPHONE DYNAMIC ISLAND / LOCKSCREEN STYLE NOTIFICATION BANNER             */}
        {/* ============================================================================== */}
        {latestNewOrderAlert && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[94%] max-w-lg transition-all duration-300 drop-shadow-2xl">
            <div
              style={{
                backgroundColor: "rgba(18, 18, 22, 0.94)",
                backdropFilter: "blur(32px) saturate(180%)",
                WebkitBackdropFilter: "blur(32px) saturate(180%)",
                boxShadow: "0 20px 50px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.14)"
              }}
              className="text-white p-3.5 sm:p-4 rounded-[26px] border border-white/15 flex items-center justify-between gap-3 font-sans"
            >
              <div className="flex items-center gap-3 min-w-0">
                {/* iOS App Icon Container */}
                <div className="relative shrink-0">
                  <div
                    className="w-11 h-11 rounded-2xl p-0.5 shadow-md flex items-center justify-center"
                    style={{ background: "linear-gradient(135deg, #f97316, #ea580c)" }}
                  >
                    <img
                      src={codeWithAbbyLogo}
                      alt="CodeWithAbby"
                      className="w-full h-full rounded-[14px] object-cover"
                    />
                  </div>
                  <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#121216] flex items-center justify-center text-[9px] font-bold">
                    ✓
                  </span>
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="text-[11px] font-semibold text-white/60 uppercase tracking-wider flex items-center gap-1.5">
                      <span>CodeWithAbby</span>
                      <span>•</span>
                      <span className="text-white/40 lowercase font-normal">now</span>
                    </span>
                    <span
                      className="text-[10px] font-mono px-2 py-0.5 rounded-full font-semibold"
                      style={{ backgroundColor: "rgba(249, 115, 22, 0.2)", color: "#fb923c" }}
                    >
                      #{latestNewOrderAlert.orderId}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white truncate leading-snug">
                    🎉 New Order from {latestNewOrderAlert.clientName}
                  </h4>
                  <p className="text-xs text-white/80 truncate">
                    Template: <span style={{ color: "#fb923c" }} className="font-medium">{latestNewOrderAlert.tplName}</span>
                    {latestNewOrderAlert.receiverName ? ` for ${latestNewOrderAlert.receiverName}` : ""}
                  </p>
                </div>
              </div>

              {/* iOS Action Pill */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("orders");
                    setLatestNewOrderAlert(null);
                  }}
                  style={orangeGlowBtnStyle}
                  className="px-3.5 py-2 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-1 active:scale-95"
                >
                  <span>Open</span>
                  <span>→</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLatestNewOrderAlert(null)}
                  className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white flex items-center justify-center transition cursor-pointer"
                  title="Dismiss"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Apple Liquid Glass Summary Widgets */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
          <div
            onClick={() => setActiveTab("orders")}
            style={glassCardStyle}
            className="p-4 sm:p-5 border cursor-pointer transition-all duration-200 active:scale-[0.98]"
          >
            <div className="flex items-center justify-between mb-2">
              <span
                style={{ color: darkMode ? "#64748B" : "#6b7280" }}
                className="text-[11px] font-semibold uppercase tracking-wider"
              >
                Client Orders
              </span>
              <span
                className="w-7 h-7 rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: darkMode ? "rgba(57, 135, 245, 0.14)" : "#fff7ed",
                  color: darkMode ? "#3987F5" : "#ea580c"
                }}
              >
                <Inbox className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <div
                style={{ color: darkMode ? "#17243A" : "#111827" }}
                className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums"
              >
                {metrics.totalOrders}
              </div>
              {metrics.pendingOrders > 0 && (
                <span
                  style={orangeGlowBtnStyle}
                  className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                >
                  {metrics.pendingOrders} New
                </span>
              )}
            </div>
            <span
              style={{ color: darkMode ? "#64748B" : "#6b7280" }}
              className="text-[11px] mt-1 block font-medium"
            >
              {metrics.pendingOrders > 0 ? `${metrics.pendingOrders} pending requests` : "All fulfilled"}
            </span>
          </div>

          <div
            style={glassCardStyle}
            className="p-4 sm:p-5 border transition-all duration-200 shadow-xs"
          >
            <div className="flex items-center justify-between mb-2">
              <span
                style={{ color: darkMode ? "#64748B" : "#6b7280" }}
                className="text-[11px] font-semibold uppercase tracking-wider"
              >
                Total Links
              </span>
              <span
                className="w-7 h-7 rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: darkMode ? "rgba(120, 184, 255, 0.2)" : "#eef2ff",
                  color: darkMode ? "#3987F5" : "#4f46e5"
                }}
              >
                <LinkIcon className="w-3.5 h-3.5" />
              </span>
            </div>
            <div
              style={{ color: darkMode ? "#17243A" : "#111827" }}
              className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums"
            >
              {metrics.totalLinks}
            </div>
            <span
              style={{ color: darkMode ? "#64748B" : "#6b7280" }}
              className="text-[11px] mt-1 block font-medium"
            >
              Generated
            </span>
          </div>

          <div
            style={glassCardStyle}
            className="p-4 sm:p-5 border transition-all duration-200 shadow-xs"
          >
            <div className="flex items-center justify-between mb-2">
              <span
                style={{ color: darkMode ? "#64748B" : "#6b7280" }}
                className="text-[11px] font-semibold uppercase tracking-wider"
              >
                Active Links
              </span>
              <span
                className="w-7 h-7 rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: darkMode ? "rgba(16, 185, 129, 0.16)" : "#ecfdf5",
                  color: darkMode ? "#059669" : "#059669"
                }}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
              </span>
            </div>
            <div
              style={{ color: darkMode ? "#059669" : "#059669" }}
              className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums"
            >
              {metrics.activeLinks}
            </div>
            <span
              style={{ color: darkMode ? "#059669" : "#047857" }}
              className="text-[11px] mt-1 block font-medium"
            >
              Live & Accessible
            </span>
          </div>

          <div
            style={glassCardStyle}
            className="p-4 sm:p-5 border transition-all duration-200 shadow-xs"
          >
            <div className="flex items-center justify-between mb-2">
              <span
                style={{ color: darkMode ? "#64748B" : "#6b7280" }}
                className="text-[11px] font-semibold uppercase tracking-wider"
              >
                Total Views
              </span>
              <span
                className="w-7 h-7 rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: darkMode ? "rgba(57, 135, 245, 0.14)" : "#fff7ed",
                  color: darkMode ? "#3987F5" : "#ea580c"
                }}
              >
                <Eye className="w-3.5 h-3.5" />
              </span>
            </div>
            <div
              style={{ color: darkMode ? "#3987F5" : "#ea580c" }}
              className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums"
            >
              {metrics.totalViews}
            </div>
            <span
              style={{ color: darkMode ? "#64748B" : "#6b7280" }}
              className="text-[11px] mt-1 block font-medium"
            >
              Client Visits
            </span>
          </div>
        </div>

        {/* Apple Liquid Glass Segmented Control Navigation Tabs */}
        <div
          className="p-1.5 flex items-center gap-1 overflow-x-auto border"
          style={{
            backgroundColor: darkMode ? "rgba(220, 235, 255, 0.65)" : "rgba(255, 255, 255, 0.55)",
            borderColor: darkMode ? "rgba(255, 255, 255, 0.85)" : "rgba(255, 255, 255, 0.75)",
            borderRadius: "20px",
            backdropFilter: "blur(28px) saturate(180%)",
            WebkitBackdropFilter: "blur(28px) saturate(180%)",
            boxShadow: darkMode ? "0 4px 16px rgba(57, 135, 245, 0.08)" : "0 4px 16px rgba(0,0,0,0.04)"
          }}
        >
          {[
            { id: "orders", label: `Client Orders (${orders.length})`, icon: Inbox, badge: metrics.pendingOrders },
            { id: "links", label: `Links (${links.length})`, icon: LinkIcon },
            { id: "create", label: "Create New Link", icon: Plus },
            { id: "templates", label: `Templates (${templates.length})`, icon: Layers }
          ].map((tab) => {
            const IconComp = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  borderRadius: "14px",
                  backgroundColor: isActive ? "#ffffff" : "transparent",
                  color: isActive ? "#17243A" : darkMode ? "#64748B" : "#4b5563",
                  boxShadow: isActive ? (darkMode ? "0 2px 10px rgba(57, 135, 245, 0.15), inset 0 1px 0 rgba(255,255,255,0.95)" : "0 2px 8px rgba(0,0,0,0.06)") : "none"
                }}
                className="px-4 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center gap-2 whitespace-nowrap cursor-pointer active:scale-[0.98]"
              >
                <IconComp
                  className="w-4 h-4"
                  style={{ color: isActive ? (darkMode ? "#3987F5" : "#f97316") : "currentColor" }}
                />
                <span>{tab.label}</span>
                {tab.badge > 0 && (
                  <span
                    style={orangeGlowBtnStyle}
                    className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                  >
                    {tab.badge} New
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ============================================================================== */}
        {/* TAB 0: CLIENT ORDERS & CUSTOMIZATION REQUESTS FROM CODEWITHABBY WEBSITE        */}
        {/* ============================================================================== */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            {/* Header with Search & Status Filter */}
            <div
              style={glassCardStyle}
              className="p-4 sm:p-5 border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs"
            >
              <div>
                <h2
                  style={{ color: darkMode ? "#17243A" : "#111827" }}
                  className="text-base font-bold tracking-tight flex items-center gap-2"
                >
                  <Inbox className="w-5 h-5" style={{ color: darkMode ? "#3987F5" : "#f97316" }} /> Client Orders & Customization Requests
                </h2>
                <p
                  style={{ color: darkMode ? "#64748B" : "#6b7280" }}
                  className="text-xs mt-0.5"
                >
                  Orders submitted on CodeWithAbby with customer messages, custom notes & uploaded photos.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                {/* Search */}
                <div className="relative flex-1 sm:w-56">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                  <input
                    type="text"
                    value={orderSearchQuery}
                    onChange={(e) => setOrderSearchQuery(e.target.value)}
                    placeholder="Search Order ID or name..."
                    style={{
                      backgroundColor: darkMode ? "rgba(255, 255, 255, 0.75)" : "rgba(0,0,0,0.035)",
                      borderColor: darkMode ? "rgba(255, 255, 255, 0.9)" : "rgba(0,0,0,0.06)",
                      color: darkMode ? "#17243A" : "#111827"
                    }}
                    className="w-full pl-9 pr-3 py-1.5 text-xs rounded-full border focus:outline-none transition"
                  />
                </div>

                {/* Filter */}
                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  style={{
                    backgroundColor: darkMode ? "rgba(255, 255, 255, 0.75)" : "rgba(0,0,0,0.035)",
                    borderColor: darkMode ? "rgba(255, 255, 255, 0.9)" : "rgba(0,0,0,0.06)",
                    color: darkMode ? "#17243A" : "#374151"
                  }}
                  className="px-3 py-1.5 text-xs rounded-full border focus:outline-none cursor-pointer transition"
                >
                  <option value="all" className="text-gray-900">All Orders ({orders.length})</option>
                  <option value="pending" className="text-gray-900">
                    Pending ({orders.filter((o) => o.custom_data?.status === "pending" || !o.custom_data?.status).length})
                  </option>
                  <option value="completed" className="text-gray-900">
                    Completed ({orders.filter((o) => o.custom_data?.status === "completed").length})
                  </option>
                </select>

                {/* Priority Sort Toggle */}
                <button
                  type="button"
                  onClick={() => setOrderSortMode((m) => (m === "latest" ? "priority" : "latest"))}
                  style={
                    orderSortMode === "priority"
                      ? primaryGlowBtnStyle
                      : {
                          backgroundColor: darkMode ? "rgba(255, 255, 255, 0.75)" : "rgba(0,0,0,0.035)",
                          borderColor: darkMode ? "rgba(255, 255, 255, 0.9)" : "rgba(0,0,0,0.06)",
                          color: darkMode ? "#17243A" : "#374151"
                        }
                  }
                  className="text-xs border rounded-full px-3 py-1.5 font-semibold cursor-pointer transition"
                  title="Sort orders by Lead Priority Score (Paid > Hot Lead > Follow Up > No Contact)"
                >
                  {orderSortMode === "priority" ? "🔥 Priority Sort" : "🕒 Latest First"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playOrderChime();
                    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
                      new Notification("🔔 Test Order Alert!", {
                        body: "Abby, your order bell sound and notifications are working perfectly!",
                        icon: "/icon-192.png"
                      });
                    } else {
                      requestNotificationPermission();
                    }
                    setLatestNewOrderAlert({
                      orderId: "TEST-9988",
                      clientName: "Priya Sharma",
                      tplName: "Interactive Birthday Wish Website",
                      receiverName: "Rahul"
                    });
                  }}
                  style={orangeGlowBtnStyle}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-full transition cursor-pointer flex items-center gap-1.5 active:scale-95"
                  title="Test Order Bell Sound & Notification Alert"
                >
                  <BellRing className="w-3.5 h-3.5 animate-bounce" />
                  <span>Test Alert</span>
                </button>

                <button
                  type="button"
                  onClick={refreshOrders}
                  style={{
                    backgroundColor: darkMode ? "rgba(220, 235, 255, 0.65)" : "rgba(0,0,0,0.05)",
                    borderColor: darkMode ? "rgba(255, 255, 255, 0.85)" : "transparent",
                    color: darkMode ? "#17243A" : "#374151"
                  }}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-full border transition cursor-pointer active:scale-95"
                  title="Refresh Orders"
                >
                  Refresh
                </button>
              </div>
            </div>

            {/* Orders List */}
            {ordersLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((s) => (
                  <div
                    key={s}
                    style={glassCardStyle}
                    className="p-5 border animate-pulse flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div
                        className="h-6 w-24 rounded-full"
                        style={{ backgroundColor: darkMode ? "rgba(57, 135, 245, 0.08)" : "rgba(0,0,0,0.06)" }}
                      />
                      <div className="space-y-2 flex-1 max-w-xs">
                        <div
                          className="h-3.5 rounded-full w-3/4"
                          style={{ backgroundColor: darkMode ? "rgba(57, 135, 245, 0.08)" : "rgba(0,0,0,0.06)" }}
                        />
                        <div
                          className="h-2.5 rounded-full w-1/2"
                          style={{ backgroundColor: darkMode ? "rgba(57, 135, 245, 0.05)" : "rgba(0,0,0,0.04)" }}
                        />
                      </div>
                    </div>
                    <div
                      className="h-7 w-24 rounded-full"
                      style={{ backgroundColor: darkMode ? "rgba(57, 135, 245, 0.08)" : "rgba(0,0,0,0.06)" }}
                    />
                  </div>
                ))}
              </div>
            ) : filteredOrders.length === 0 ? (
              <div style={glassCardStyle} className="p-12 text-center border shadow-xs">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3"
                  style={{
                    backgroundColor: darkMode ? "rgba(57, 135, 245, 0.12)" : "#fff7ed",
                    color: darkMode ? "#3987F5" : "#f97316"
                  }}
                >
                  <Inbox className="w-7 h-7" />
                </div>
                <h3
                  style={{ color: darkMode ? "#17243A" : "#111827" }}
                  className="text-base font-bold mb-1"
                >
                  No Orders Found
                </h3>
                <p
                  style={{ color: darkMode ? "#64748B" : "#6b7280" }}
                  className="text-xs max-w-sm mx-auto mb-4"
                >
                  {orderSearchQuery || orderStatusFilter !== "all"
                    ? "No orders match your search filters."
                    : "When a customer submits an order on the CodeWithAbby website, their full message, custom letter, notes, and photos will appear right here!"}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((ord) => {
                  const custom = ord.custom_data || {};
                  const orderId = custom.orderId || ord.slug.replace("order-", "").toUpperCase();
                  const tpl = getTemplate(ord.template_id || custom.templateId);
                  const isCompleted = custom.status === "completed";
                  const photos = custom.photos || [];
                  const customization = custom.customization || {};
                  const generatedSlug = custom.generatedSlug || (ord.slug && !ord.slug.startsWith("order-") ? ord.slug : null);
                  const isExpanded = expandedOrderIds.has(ord.id);
                  const customerName = ord.sender_name || custom.customerName || "Customer";
                  const receiverName = ord.receiver_name || custom.receiverName || "Recipient";
                  const liveUrl = generatedSlug ? `${window.location.origin}/p/${generatedSlug}` : null;
                  const voiceNote = customization.voiceNote || custom.voiceNoteUrl || custom.voiceNote || customization.audio;
                  const leadInfo = computeLeadPriority(ord);
                  const contact = leadInfo.contact;

                  // --------------------------------------------------------------------------
                  // 1. COMPACT VIEW (FOR COMPLETED ORDERS - DEFAULT COLLAPSED)
                  // --------------------------------------------------------------------------
                  if (isCompleted && !isExpanded) {
                    return (
                      <div
                        key={ord.id}
                        style={{ ...glassCardStyle, borderRadius: "20px" }}
                        className={`p-3.5 sm:p-4 border transition-all duration-200 flex flex-wrap items-center justify-between gap-3 text-xs ${
                          darkMode ? "text-[#17243A]" : "text-gray-800 shadow-2xs"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${
                              darkMode
                                ? "bg-emerald-500/15 text-emerald-700 border-emerald-500/25"
                                : "bg-emerald-50 text-emerald-700 border-emerald-200"
                            }`}
                          >
                            #{orderId}
                          </span>
                          <div className="min-w-0">
                            <p className={`font-bold truncate ${darkMode ? "text-[#17243A]" : "text-gray-900"}`}>
                              {customerName} <span className="text-gray-400 font-normal">➔</span> {receiverName}
                            </p>
                            <p className={`text-[11px] truncate ${darkMode ? "text-[#64748B]" : "text-gray-500"}`}>
                              {custom.templateName || tpl.name} •{" "}
                              <span className={darkMode ? "text-emerald-600 font-medium" : "text-emerald-600 font-medium"}>
                                {custom.price || "₹99"}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          {liveUrl && (
                            <button
                              type="button"
                              onClick={() => openInAppPreview(liveUrl, `${receiverName} — ${tpl.name}`)}
                              className={`px-3 py-1 rounded-full font-semibold flex items-center gap-1 transition text-[11px] active:scale-95 cursor-pointer ${
                                darkMode
                                  ? "bg-[#78B8FF]/20 text-[#3987F5] hover:bg-[#78B8FF]/30 border border-[#78B8FF]/35"
                                  : "bg-pink-50 text-[#d84b5a] hover:bg-pink-100"
                              }`}
                            >
                              <Eye className="w-3 h-3" /> /p/{generatedSlug}
                            </button>
                          )}

                          {custom.customerPhone && liveUrl && (
                            <a
                              href={`https://wa.me/${custom.customerPhone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                                `Hey ${customerName}! 🎉 Your personalized website for ${receiverName} is READY! ❤️✨\n\n🔗 Click here to open the surprise website:\n${liveUrl}\n\nLet me know how you like it! 🚀`
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1 transition text-[11px] active:scale-95"
                              title="Send ready website link on WhatsApp"
                            >
                              <Phone className="w-3 h-3" /> WhatsApp
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => setReceiptOrder({ order: ord, liveUrl })}
                            className={`px-3 py-1 rounded-full font-semibold flex items-center gap-1 transition text-[11px] cursor-pointer active:scale-95 ${
                              darkMode
                                ? "bg-rose-500/15 text-rose-700 border border-rose-500/25 hover:bg-rose-500/25"
                                : "bg-rose-50 text-[#9E1030] border border-rose-200 hover:bg-rose-100"
                            }`}
                            title="Generate Branded Order Receipt"
                          >
                            <Receipt className="w-3 h-3" /> Receipt
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleOrderStatus(ord, "pending")}
                            className={`px-3 py-1 rounded-full border text-[11px] transition cursor-pointer active:scale-95 ${
                              darkMode
                                ? "border-white/80 bg-white/40 text-[#64748B] hover:text-[#17243A] hover:bg-white/70"
                                : "border-black/[0.08] text-gray-600 hover:text-gray-900 hover:bg-black/[0.04]"
                            }`}
                            title="Move back to Pending"
                          >
                            Reopen
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleOrderExpand(ord.id)}
                            className={`px-3 py-1 rounded-full font-semibold flex items-center gap-1 transition cursor-pointer text-[11px] active:scale-95 ${
                              darkMode
                                ? "bg-white/60 hover:bg-white/80 text-[#17243A] border border-white/80"
                                : "bg-black/[0.05] hover:bg-black/[0.09] text-gray-700"
                            }`}
                          >
                            Details <ChevronDown className="w-3 h-3" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteOrder(ord)}
                            className="p-1.5 text-gray-400 hover:text-red-500 transition cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  }

                  // --------------------------------------------------------------------------
                  // 2. DETAILED VIEW (FOR PENDING ORDERS OR EXPANDED COMPLETED ORDERS)
                  // --------------------------------------------------------------------------
                  return (
                    <div
                      key={ord.id}
                      style={glassCardStyle}
                      className="p-5 sm:p-6 border transition-all space-y-4"
                    >
                      {/* Top Bar: Order ID, Status, Timestamp */}
                      <div
                        className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b"
                        style={{ borderColor: darkMode ? "rgba(255,255,255,0.85)" : "rgba(0,0,0,0.06)" }}
                      >
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span
                            className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg border"
                            style={{
                              backgroundColor: darkMode ? "rgba(57, 135, 245, 0.1)" : "rgba(0,0,0,0.04)",
                              borderColor: darkMode ? "rgba(120, 184, 255, 0.35)" : "rgba(0,0,0,0.08)",
                              color: darkMode ? "#17243A" : "#1f2937"
                            }}
                          >
                            #{orderId}
                          </span>
                          <span
                            className="text-xs font-bold"
                            style={{ color: darkMode ? "#17243A" : "#111827" }}
                          >
                            {custom.templateName || tpl.name}
                          </span>
                          <span
                            className="text-[10px] px-2.5 py-0.5 rounded-full font-semibold"
                            style={{
                              backgroundColor: darkMode ? "rgba(57, 135, 245, 0.12)" : "#fff7ed",
                              color: darkMode ? "#3987F5" : "#ea580c"
                            }}
                          >
                            {tpl.category}
                          </span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                              leadInfo.tone === "emerald"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : leadInfo.tone === "orange"
                                ? "bg-orange-50 text-orange-700 border-orange-200"
                                : leadInfo.tone === "amber"
                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                : "bg-gray-100 text-gray-500 border-gray-200"
                            }`}
                          >
                            {leadInfo.label}
                          </span>
                          {custom.vipPack && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-50 text-amber-700 border border-amber-200">
                              💎 VIP PACK
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold flex items-center gap-1 border"
                            style={
                              isCompleted
                                ? {
                                    backgroundColor: darkMode ? "rgba(16,185,129,0.15)" : "#ecfdf5",
                                    color: darkMode ? "#059669" : "#047857",
                                    borderColor: darkMode ? "rgba(16,185,129,0.28)" : "#a7f3d0"
                                  }
                                : {
                                    backgroundColor: darkMode ? "rgba(57, 135, 245, 0.12)" : "#fff7ed",
                                    color: darkMode ? "#3987F5" : "#c2410c",
                                    borderColor: darkMode ? "rgba(120, 184, 255, 0.35)" : "#fed7aa"
                                  }
                            }
                          >
                            <Clock className="w-3 h-3" />
                            {isCompleted ? "Completed" : "Pending Fulfillment"}
                          </span>

                          <span
                            className="text-[11px]"
                            style={{ color: darkMode ? "#64748B" : "#9ca3af" }}
                          >
                            {ord.created_at ? new Date(ord.created_at).toLocaleString() : "Just now"}
                          </span>
                        </div>
                      </div>

                      {/* Customer Info & WhatsApp Contact */}
                      <div
                        style={subPanelStyle}
                        className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 border text-xs"
                      >
                        <div>
                          <span
                            style={{ color: darkMode ? "#64748B" : "#9ca3af" }}
                            className="block text-[10px] uppercase font-semibold"
                          >
                            Customer (From)
                          </span>
                          <span
                            style={{ color: darkMode ? "#17243A" : "#1f2937" }}
                            className="font-bold"
                          >
                            {customerName}
                          </span>
                        </div>
                        <div>
                          <span
                            style={{ color: darkMode ? "#64748B" : "#9ca3af" }}
                            className="block text-[10px] uppercase font-semibold"
                          >
                            Recipient (For)
                          </span>
                          <span
                            style={{ color: darkMode ? "#17243A" : "#1f2937" }}
                            className="font-bold"
                          >
                            {receiverName}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <span
                              style={{ color: darkMode ? "#64748B" : "#9ca3af" }}
                              className="block text-[10px] uppercase font-semibold"
                            >
                              Order Price
                            </span>
                            <span
                              style={{ color: darkMode ? "#059669" : "#059669" }}
                              className="font-bold"
                            >
                              {custom.price || "₹99"}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap justify-end">
                            {contact.waDigits && (
                              <a
                                href={`https://wa.me/${contact.waDigits}?text=${encodeURIComponent(
                                  buildFollowUpMessage(ord, leadInfo.label === "FOLLOW UP" ? "discount" : "nudge")
                                )}`}
                                target="_blank"
                                rel="noreferrer"
                                className="px-2.5 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold flex items-center gap-1 transition"
                                title={`Follow up with ${contact.phone} on WhatsApp`}
                              >
                                <Phone className="w-3 h-3" /> Follow Up
                              </a>
                            )}
                            {contact.email && (
                              <a
                                href={`mailto:${contact.email}?subject=${encodeURIComponent(`Your CodeWithAbby Order #${orderId}`)}&body=${encodeURIComponent(buildFollowUpMessage(ord, "nudge"))}`}
                                className="px-2.5 py-1 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[10px] font-bold transition"
                                title={contact.email}
                              >
                                📧 Email
                              </a>
                            )}
                            {contact.instagram && (
                              <a
                                href={`https://instagram.com/${contact.instagram}`}
                                target="_blank"
                                rel="noreferrer"
                                className="px-2.5 py-1 rounded-full bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 text-[10px] font-bold transition"
                              >
                                @{contact.instagram}
                              </a>
                            )}
                            {!contact.hasAnyContact && (
                              <span className="text-[10px] text-gray-400 italic">
                                No contact captured
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Auto-Generated Live Link Delivery Banner */}
                      {liveUrl && (
                        <div
                          className="p-3.5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                          style={{
                            backgroundColor: darkMode ? "rgba(220, 235, 255, 0.65)" : "rgba(236, 253, 245, 0.85)",
                            borderColor: darkMode ? "rgba(255, 255, 255, 0.85)" : "#a7f3d0"
                          }}
                        >
                          <div className="min-w-0">
                            <span
                              style={{ color: darkMode ? "#3987F5" : "#065f46" }}
                              className="text-[10px] font-bold uppercase tracking-wider block"
                            >
                              ✨ Live Website Ready to Share:
                            </span>
                            <a
                              href={liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              style={{ color: darkMode ? "#17243A" : "#064e3b" }}
                              className="font-mono font-semibold hover:underline truncate block max-w-sm sm:max-w-md"
                            >
                              {liveUrl}
                            </a>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap">
                            {custom.customerPhone && (
                              <a
                                href={`https://wa.me/${custom.customerPhone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                                  `Hey ${customerName}! 🎉 Your personalized website for ${receiverName} is READY! ❤️✨\n\n🔗 Tap here to open your surprise website:\n${liveUrl}\n\nCheck it out and let me know how you like it! 🚀`
                                )}`}
                                target="_blank"
                                rel="noreferrer"
                                className="px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 shadow-sm transition text-xs active:scale-95"
                                title="1-Click Send live website link on WhatsApp"
                              >
                                <Phone className="w-3.5 h-3.5" /> 🚀 Send on WhatsApp
                              </a>
                            )}

                            <button
                              type="button"
                              onClick={() => openInAppPreview(liveUrl, `${receiverName} — ${tpl.name}`)}
                              style={{
                                backgroundColor: darkMode ? "#ffffff" : "#ffffff",
                                borderColor: darkMode ? "rgba(255,255,255,0.85)" : "#a7f3d0",
                                color: darkMode ? "#17243A" : "#065f46"
                              }}
                              className="px-3 py-1.5 rounded-full border font-semibold flex items-center gap-1 transition text-xs cursor-pointer active:scale-95"
                            >
                              <Eye className="w-3.5 h-3.5" /> Preview
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(liveUrl);
                                alert("Live website link copied to clipboard! 📋");
                              }}
                              style={{
                                backgroundColor: darkMode ? "#ffffff" : "#ffffff",
                                borderColor: darkMode ? "rgba(255,255,255,0.85)" : "#e5e7eb",
                                color: darkMode ? "#17243A" : "#374151"
                              }}
                              className="px-3 py-1.5 rounded-full border font-semibold flex items-center gap-1 transition text-xs cursor-pointer active:scale-95"
                            >
                              <Copy className="w-3.5 h-3.5" /> Copy
                            </button>

                            <button
                              type="button"
                              onClick={() => setQrModalLink({
                                receiver_name: receiverName,
                                sender_name: customerName,
                                slug: ord.link_slug,
                                title: custom.templateName || tpl.name,
                                url: liveUrl
                              })}
                              style={{
                                backgroundColor: darkMode ? "#ffffff" : "#ffffff",
                                borderColor: darkMode ? "rgba(255,255,255,0.85)" : "#fbcfe8",
                                color: darkMode ? "#e11d48" : "#be185d"
                              }}
                              className="px-3 py-1.5 rounded-full border font-semibold flex items-center gap-1 transition text-xs cursor-pointer active:scale-95"
                              title="Generate Romantic Heart QR Gift Card"
                            >
                              <Heart className="w-3.5 h-3.5 fill-current text-rose-500" /> QR Card
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Voice Note / Audio Message (Option 1) */}
                      {voiceNote && (
                        <div
                          className="p-3 rounded-2xl border flex items-center justify-between gap-3 text-xs"
                          style={{
                            backgroundColor: darkMode ? "rgba(220, 235, 255, 0.6)" : "rgba(255, 247, 237, 0.85)",
                            borderColor: darkMode ? "rgba(255, 255, 255, 0.85)" : "#fed7aa"
                          }}
                        >
                          <div className="flex items-center gap-2">
                            <div
                              style={primaryGlowBtnStyle}
                              className="w-8 h-8 rounded-xl flex items-center justify-center text-white"
                            >
                              <Mic className="w-4 h-4" />
                            </div>
                            <div>
                              <p
                                style={{ color: darkMode ? "#17243A" : "#111827" }}
                                className="font-bold"
                              >
                                Customer Attached Voice Note / Song
                              </p>
                              <p
                                style={{ color: darkMode ? "#64748B" : "#6b7280" }}
                                className="text-[11px]"
                              >
                                Plays when recipient opens letter
                              </p>
                            </div>
                          </div>
                          <audio controls src={voiceNote} className="h-8 max-w-xs" />
                        </div>
                      )}

                      {/* Customization Details: What to change */}
                      <div className="space-y-2">
                        <span
                          style={{ color: darkMode ? "#3987F5" : "#ea580c" }}
                          className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
                        >
                          <FileText className="w-3.5 h-3.5" /> Customization Notes & Messages
                        </span>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          {Object.entries(customization).map(([k, v]) => {
                            if (!v || typeof v === "object" || k === "photo" || k === "photo2" || k === "photo3" || k === "voiceNote" || k === "audio") return null;
                            const textVal = String(v);
                            const isLong = textVal.length > 90 || textVal.includes("\n");
                            const isLetterExpanded = expandedLetterIds.has(`${ord.id}-${k}`);

                            if (isLong) {
                              return (
                                <div
                                  key={k}
                                  className="sm:col-span-2 p-3 border space-y-1.5"
                                  style={{
                                    backgroundColor: darkMode ? "rgba(220, 235, 255, 0.5)" : "rgba(255, 247, 237, 0.7)",
                                    borderColor: darkMode ? "rgba(120, 184, 255, 0.4)" : "#fed7aa",
                                    borderRadius: "16px"
                                  }}
                                >
                                  <div className="flex items-center justify-between">
                                    <span
                                      style={{ color: darkMode ? "#3987F5" : "#ea580c" }}
                                      className="text-[10px] font-bold uppercase"
                                    >
                                      {k.replace(/([A-Z])/g, " $1")}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => toggleLetterExpand(`${ord.id}-${k}`)}
                                      style={{ color: darkMode ? "#3987F5" : "#ea580c" }}
                                      className="text-[11px] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                                    >
                                      {isLetterExpanded ? (
                                        <>Show less <ChevronUp className="w-3 h-3" /></>
                                      ) : (
                                        <>Read full message ({textVal.length} chars) <ChevronDown className="w-3 h-3" /></>
                                      )}
                                    </button>
                                  </div>
                                  <p
                                    style={{ color: darkMode ? "#17243A" : "#1f2937" }}
                                    className="whitespace-pre-wrap font-medium leading-relaxed"
                                  >
                                    {isLetterExpanded ? textVal : `${textVal.slice(0, 110)}...`}
                                  </p>
                                </div>
                              );
                            }

                            return (
                              <div
                                key={k}
                                style={subPanelStyle}
                                className="p-2.5 border"
                              >
                                <span
                                  style={{ color: darkMode ? "#64748B" : "#9ca3af" }}
                                  className="text-[10px] font-semibold uppercase block mb-0.5"
                                >
                                  {k.replace(/([A-Z])/g, " $1")}
                                </span>
                                <p
                                  style={{ color: darkMode ? "#17243A" : "#1f2937" }}
                                  className="font-medium truncate"
                                >
                                  {textVal}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Attached Photos Gallery */}
                      {photos.length > 0 && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span
                              style={{ color: darkMode ? "#17243A" : "#374151" }}
                              className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
                            >
                              <ImageIcon className="w-3.5 h-3.5" style={{ color: darkMode ? "#3987F5" : "#f97316" }} />
                              Customer Attached Photos ({photos.length})
                            </span>
                            <span
                              style={{ color: darkMode ? "#059669" : "#059669" }}
                              className="text-[11px] font-medium"
                            >
                              ✓ {photos.length} photos delivered
                            </span>
                          </div>

                          <div className="flex items-center gap-3 overflow-x-auto pb-2">
                            {photos.map((p, pIdx) => (
                              <div
                                key={pIdx}
                                className="group relative w-20 h-20 shrink-0 rounded-2xl overflow-hidden border border-gray-200 bg-gray-100 shadow-2xs"
                              >
                                <img
                                  src={p.dataUrl}
                                  alt={p.name || `Photo ${pIdx + 1}`}
                                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                />

                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-1.5 p-1">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedPhotoModal({ url: p.dataUrl, name: p.name || `Photo ${pIdx + 1}` })}
                                    className="p-1 rounded-md bg-white text-gray-800 text-[10px] cursor-pointer"
                                    title="Zoom"
                                  >
                                    <ZoomIn className="w-3 h-3" />
                                  </button>
                                  <a
                                    href={p.dataUrl}
                                    download={p.name || `order-${orderId}-photo-${pIdx + 1}.jpg`}
                                    className="p-1 rounded-md bg-[#3987F5] text-white text-[10px] cursor-pointer"
                                    title="Download"
                                  >
                                    <Download className="w-3 h-3" />
                                  </a>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Order Action Buttons */}
                      <div
                        className="pt-3 border-t flex flex-wrap items-center justify-between gap-2.5"
                        style={{ borderColor: darkMode ? "rgba(255,255,255,0.85)" : "rgba(0,0,0,0.06)" }}
                      >
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => handleGenerateFromOrder(ord)}
                            style={primaryGlowBtnStyle}
                            className="px-4 py-2 rounded-full text-xs font-semibold tracking-wide flex items-center gap-1.5 transition cursor-pointer active:scale-95 text-white"
                          >
                            <Sparkles className="w-3.5 h-3.5" /> ⚡ 1-Click Generate / Edit Link
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleOrderStatus(ord, isCompleted ? "pending" : "completed")}
                            style={
                              isCompleted
                                ? {
                                    backgroundColor: darkMode ? "rgba(220, 235, 255, 0.65)" : "transparent",
                                    borderColor: darkMode ? "rgba(255, 255, 255, 0.85)" : "#e5e7eb",
                                    color: darkMode ? "#17243A" : "#4b5563"
                                  }
                                : {
                                    backgroundColor: darkMode ? "rgba(16,185,129,0.15)" : "#ecfdf5",
                                    borderColor: darkMode ? "rgba(16,185,129,0.28)" : "#a7f3d0",
                                    color: darkMode ? "#059669" : "#047857"
                                  }
                            }
                            className="px-3.5 py-2 rounded-full text-xs font-semibold border transition cursor-pointer flex items-center gap-1.5 active:scale-95"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {isCompleted ? "Mark as Pending" : "Mark as Completed"}
                          </button>

                          {isCompleted && (
                            <button
                              type="button"
                              onClick={() => toggleOrderExpand(ord.id)}
                              style={{
                                backgroundColor: darkMode ? "rgba(220, 235, 255, 0.65)" : "rgba(0,0,0,0.05)",
                                borderColor: darkMode ? "rgba(255, 255, 255, 0.85)" : "transparent",
                                color: darkMode ? "#17243A" : "#374151"
                              }}
                              className="px-3.5 py-2 rounded-full text-xs font-semibold border transition cursor-pointer flex items-center gap-1 active:scale-95"
                            >
                              Collapse <ChevronUp className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteOrder(ord)}
                          className="p-2 text-gray-400 hover:text-red-500 rounded-full transition cursor-pointer"
                          title="Delete Order"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ============================================================================== */}
        {/* TAB 1: PERSONALIZED LINKS (DROPDOWN WITH ARROW TO CHANGE TEMPLATE)             */}
        {/* ============================================================================== */}
        {activeTab === "links" && (
          <div className="space-y-4">
            {/* Header with Compact Template Dropdown Selector */}
            <div
              style={glassCardStyle}
              className="relative z-30 p-4 border shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
            >
              {/* Dropdown Selector */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setTemplateDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-3 bg-gray-50 hover:bg-gray-100/90 border border-gray-200/90 px-3.5 py-2 rounded-2xl transition shadow-2xs group"
                >
                  <img
                    src={selectedViewTemplateObj?.thumbnailUrl}
                    alt={selectedViewTemplateObj?.name}
                    className="w-9 h-9 rounded-xl object-cover border border-gray-200"
                    onError={(e) => {
                      e.target.style.opacity = "0.7";
                    }}
                  />
                  <div className="text-left">
                    <div className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                      {selectedViewTemplateObj?.name}
                      <span className="text-[10px] text-gray-400 font-normal">
                        ({currentTemplateLinks.length} links)
                      </span>
                    </div>
                    <span className="text-[11px] text-gray-500">Click to switch template</span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-400 group-hover:text-gray-700 ml-1 transition-transform duration-200 ${
                      templateDropdownOpen ? "rotate-180 text-[#d84b5a]" : ""
                    }`}
                  />
                </button>

                {/* Dropdown Menu */}
                {templateDropdownOpen && (
                  <div className="absolute left-0 top-full mt-2 w-72 sm:w-80 max-h-80 overflow-y-auto bg-white border border-[#f1dede] rounded-2xl shadow-2xl z-50 p-2 space-y-1">
                    <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                      Switch Template
                    </div>
                    <div
                      onClick={() => {
                        setCurrentViewTemplate("all");
                        setTemplateDropdownOpen(false);
                      }}
                      className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition ${
                        currentViewTemplate === "all"
                          ? "bg-[#d84b5a] text-white"
                          : "hover:bg-gray-50 text-gray-800"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-pink-100 flex items-center justify-center text-xs">✨</div>
                        <span className="text-xs font-semibold">All Templates (All Links)</span>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/10">
                        {links.length}
                      </span>
                    </div>
                    {templates.map((tpl) => {
                      const isSelected = currentViewTemplate === tpl.id;
                      const countForTpl = links.filter((l) => l.template_id === tpl.id).length;
                      return (
                        <div
                          key={tpl.id}
                          onClick={() => {
                            setCurrentViewTemplate(tpl.id);
                            setTemplateDropdownOpen(false);
                          }}
                          className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition ${
                            isSelected
                              ? "bg-[#d84b5a] text-white"
                              : "hover:bg-gray-50 text-gray-800"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <img
                              src={tpl.thumbnailUrl}
                              alt=""
                              className="w-7 h-7 rounded-lg object-cover"
                              onError={(e) => {
                                e.target.style.display = "none";
                              }}
                            />
                            <span className="text-xs font-bold block">{tpl.name}</span>
                          </div>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                              isSelected
                                ? "bg-white/20 text-white"
                                : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            {countForTpl}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Search & Actions */}
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <div className="relative w-full sm:w-56">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search links..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{
                      backgroundColor: darkMode ? "rgba(255, 255, 255, 0.75)" : "rgba(0,0,0,0.035)",
                      borderColor: darkMode ? "rgba(255, 255, 255, 0.9)" : "rgba(0,0,0,0.06)",
                      color: darkMode ? "#17243A" : "#111827"
                    }}
                    className="w-full pl-9 pr-3 py-1.5 text-xs rounded-full border focus:outline-none transition"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  style={{
                    backgroundColor: darkMode ? "rgba(255, 255, 255, 0.75)" : "rgba(0,0,0,0.035)",
                    borderColor: darkMode ? "rgba(255, 255, 255, 0.9)" : "rgba(0,0,0,0.06)",
                    color: darkMode ? "#17243A" : "#374151"
                  }}
                  className="text-xs border rounded-full px-3 py-1.5 focus:outline-none cursor-pointer"
                >
                  <option value="all" className="text-gray-900">All</option>
                  <option value="active" className="text-gray-900">Live</option>
                  <option value="inactive" className="text-gray-900">Paused</option>
                </select>

                <button
                  onClick={() => {
                    const targetTpl = currentViewTemplate === "all" ? "birthday-wish" : currentViewTemplate;
                    const tplObj = getTemplate(targetTpl);
                    setSelectedTemplate(targetTpl);
                    setDynamicFormData(tplObj?.defaultData ? { ...tplObj.defaultData } : { senderName: "", receiverName: "" });
                    setCustomSlug("");
                    setCreatedLinkResult(null);
                    setActiveTab("create");
                  }}
                  style={orangeGlowBtnStyle}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 transition shrink-0 cursor-pointer active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" /> New Link
                </button>
              </div>
            </div>

            {/* Current Template Links Table */}
            <div style={glassCardStyle} className="relative z-10 border shadow-xs overflow-hidden">
              {loading ? (
                <div className="p-6 space-y-3">
                  {[1, 2, 3].map((s) => (
                    <div
                      key={s}
                      className="p-4 rounded-2xl animate-pulse flex items-center justify-between gap-4"
                      style={{ backgroundColor: darkMode ? "rgba(57, 135, 245, 0.05)" : "rgba(0,0,0,0.03)" }}
                    >
                      <div className="space-y-2 flex-1 max-w-xs">
                        <div className="h-3.5 rounded-full w-2/3" style={{ backgroundColor: darkMode ? "rgba(57, 135, 245, 0.08)" : "rgba(0,0,0,0.06)" }} />
                        <div className="h-2.5 rounded-full w-1/2" style={{ backgroundColor: darkMode ? "rgba(57, 135, 245, 0.05)" : "rgba(0,0,0,0.04)" }} />
                      </div>
                      <div className="h-7 w-20 rounded-full" style={{ backgroundColor: darkMode ? "rgba(57, 135, 245, 0.08)" : "rgba(0,0,0,0.06)" }} />
                    </div>
                  ))}
                </div>
              ) : currentTemplateLinks.length === 0 ? (
                <div className="p-10 text-center text-gray-500">
                  <Heart className="w-8 h-8 mx-auto mb-2" style={{ color: darkMode ? "#3987F5" : "#f97316" }} />
                  <p className="font-semibold text-sm" style={{ color: darkMode ? "#17243A" : "#374151" }}>
                    No links for {selectedViewTemplateObj?.name}
                  </p>
                  <p className="text-xs mt-1" style={{ color: darkMode ? "#64748B" : "#9ca3af" }}>
                    Click "New Link" to generate a personalized page with this template!
                  </p>
                  <button
                    onClick={() => {
                      const targetTpl = currentViewTemplate === "all" ? "birthday-wish" : currentViewTemplate;
                      const tplObj = getTemplate(targetTpl);
                      setSelectedTemplate(targetTpl);
                      setDynamicFormData(tplObj?.defaultData ? { ...tplObj.defaultData } : { senderName: "", receiverName: "" });
                      setCustomSlug("");
                      setCreatedLinkResult(null);
                      setActiveTab("create");
                    }}
                    style={orangeGlowBtnStyle}
                    className="mt-3 px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer active:scale-95"
                  >
                    Create Link Now
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-gray-50/70 border-b border-[#f1dede] text-gray-500 uppercase tracking-wider text-[11px] font-semibold">
                        <th className="py-3 px-4">Link Slug</th>
                        <th className="py-3 px-4">Sender ➔ Receiver</th>
                        <th className="py-3 px-4 text-center">Views</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {currentTemplateLinks.map((link) => (
                        <tr key={link.id} className="hover:bg-gray-50/60 transition group">
                          {/* Slug */}
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-medium text-gray-900 bg-gray-100 px-2 py-0.5 rounded-md text-xs">
                                /p/{link.slug}
                              </span>
                              <button
                                onClick={() => handleCopy(link)}
                                className="p-1 text-gray-400 hover:text-gray-700 transition rounded"
                                title="Copy Share Link"
                              >
                                {copiedSlug === link.slug ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                            {/* Mobile quick actions so Pause & Open are visible without horizontal scroll */}
                            <div className="flex sm:hidden items-center gap-1.5 mt-1.5">
                              <button
                                type="button"
                                onClick={() => handleToggleActive(link)}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold transition ${
                                  link.is_active
                                    ? "bg-amber-50 text-amber-700 border border-amber-200"
                                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                }`}
                              >
                                {link.is_active ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
                                {link.is_active ? "Pause" : "Resume"}
                              </button>
                              <button
                                type="button"
                                onClick={() => openInAppPreview(getShareableUrl(link), `${link.receiver_name || link.slug}`)}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-700"
                              >
                                <Eye className="w-2.5 h-2.5" /> Open
                              </button>
                              <button
                                type="button"
                                onClick={() => setQrModalLink(link)}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-[#9E1030]"
                              >
                                <QrCode className="w-2.5 h-2.5" /> QR
                              </button>
                            </div>
                          </td>

                          {/* Couple */}
                          <td className="py-3 px-4 font-medium text-gray-800">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[#d84b5a]">{link.sender_name}</span>
                              <span className="text-gray-400 mx-1">➔</span>
                              <span className="text-gray-900 font-semibold">
                                {link.receiver_name}
                              </span>
                            </div>
                          </td>

                          {/* Views & First Opened */}
                          <td className="py-3 px-4 text-center text-gray-600 font-medium">
                            <span className="inline-flex items-center gap-1">
                              <Eye className="w-3 h-3 text-gray-400" />
                              {link.views_count || 0}
                            </span>
                            {link.custom_data?.first_opened_at ? (
                              <div className="text-[10px] text-emerald-600 font-semibold mt-0.5 whitespace-nowrap">
                                👀 {new Date(link.custom_data.first_opened_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                              </div>
                            ) : (
                              <div className="text-[10px] text-gray-400 mt-0.5">Unopened</div>
                            )}
                          </td>

                          {/* Status */}
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() => handleToggleActive(link)}
                              title={link.is_active ? "Click to Pause this template" : "Click to Resume this template"}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                                link.is_active
                                  ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                  : "bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  link.is_active ? "bg-emerald-500" : "bg-amber-500"
                                }`}
                              />
                              {link.is_active ? "Live" : "Paused"}
                            </button>
                          </td>

                          {/* Actions */}
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              {/* Pause / Resume Button */}
                              <button
                                type="button"
                                onClick={() => handleToggleActive(link)}
                                className={`p-1.5 rounded-lg transition cursor-pointer ${
                                  link.is_active
                                    ? "text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                                    : "text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                                }`}
                                title={link.is_active ? "Pause Template" : "Resume Template"}
                              >
                                {link.is_active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                              </button>

                              {/* QR Code Button */}
                              <button
                                onClick={() => setQrModalLink(link)}
                                className="p-1.5 text-gray-500 hover:text-[#d84b5a] hover:bg-red-50 rounded-lg transition cursor-pointer"
                                title="Download Printable QR Card"
                              >
                                <QrCode className="w-4 h-4" />
                              </button>

                              {/* WhatsApp Share Button */}
                              <button
                                onClick={() => handleWhatsAppShare(link)}
                                className="p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition cursor-pointer"
                                title="Share on WhatsApp"
                              >
                                <Share2 className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() => openInAppPreview(getShareableUrl(link), `${link.receiver_name || link.slug}`)}
                                className="p-1.5 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition cursor-pointer"
                                title="Open Template (Back returns to Admin)"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleOpenEdit(link)}
                                className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition"
                                title="Edit Details"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setDeletingLink(link)}
                                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                                title="Delete Link"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================================== */}
        {/* TAB 2: CREATE NEW LINK WITH INDIVIDUAL TEMPLATE PHOTOS & ALL EDITABLE FIELDS   */}
        {/* ============================================================================== */}
        {activeTab === "create" && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div style={glassCardStyle} className="p-6 sm:p-8 border shadow-sm">
              <div className="mb-6">
                <h2
                  style={{ color: darkMode ? "#17243A" : "#111827" }}
                  className="text-xl font-bold tracking-tight"
                >
                  Create Personalized Link
                </h2>
                <p
                  style={{ color: darkMode ? "#64748B" : "#6b7280" }}
                  className="text-xs mt-1"
                >
                  Choose a template, change all its customizable content, and generate a client link.
                </p>
              </div>

              {createError && (
                <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 flex items-center gap-2.5 text-red-700 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{createError}</span>
                </div>
              )}

              <form onSubmit={handleCreateLink} className="space-y-5">
                {/* 1. Template Visual Picker (Each template with its unique original photo) */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-2">
                    Choose Template ({templates.length} Available)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {templates.map((tpl) => {
                      const isSelected = selectedTemplate === tpl.id;
                      return (
                        <div
                          key={tpl.id}
                          data-template-id={tpl.id}
                          onClick={() => setSelectedTemplate(tpl.id)}
                          className={`cursor-pointer rounded-2xl border p-2.5 transition flex flex-col justify-between ${
                            isSelected
                              ? "border-[#d84b5a] bg-[#fcecee]/40 ring-2 ring-[#d84b5a]/30"
                              : "border-gray-200 bg-white hover:border-gray-300"
                          }`}
                        >
                          <div className="w-full h-24 rounded-xl overflow-hidden bg-gray-100 mb-2">
                            <img
                              src={tpl.thumbnailUrl || templateThumbnails[tpl.id]}
                              alt={tpl.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                if (tpl.id && templateThumbnails[tpl.id] && e.target.src !== templateThumbnails[tpl.id]) {
                                  e.target.src = templateThumbnails[tpl.id];
                                } else {
                                  e.target.style.opacity = "0.7";
                                }
                              }}
                            />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-gray-900 block truncate">
                              {tpl.name}
                            </span>
                            <span className="text-[10px] text-gray-500 block truncate">
                              {tpl.category}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. All Editable Fields For This Specific Template */}
                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#d84b5a] block">
                    All Editable Fields for {activeTemplateObj?.name}
                  </span>

                  {activeTemplateObj?.supportedFields?.map((field) => (
                    <div key={field.key}>
                      {field.type === "image" ? (
                        <ImageUploadField
                          label={field.label}
                          value={dynamicFormData[field.key] || ""}
                          onChange={(val) => handleDynamicFieldChange(field.key, val)}
                          required={field.required}
                        />
                      ) : field.type === "textarea" ? (
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            {field.label} {field.required && <span className="text-red-500">*</span>}
                          </label>
                          <textarea
                            rows={4}
                            value={dynamicFormData[field.key] || ""}
                            onChange={(e) => handleDynamicFieldChange(field.key, e.target.value)}
                            placeholder={field.placeholder}
                            className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EE95BB] resize-y"
                          />
                        </div>
                      ) : (
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            {field.label} {field.required && <span className="text-red-500">*</span>}
                          </label>
                          <input
                            type="text"
                            required={field.required}
                            value={dynamicFormData[field.key] || ""}
                            onChange={(e) => handleDynamicFieldChange(field.key, e.target.value)}
                            placeholder={field.placeholder}
                            className="w-full px-3.5 py-2 text-xs sm:text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EE95BB]"
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Clean Collapsible VIP Pack Add-ons & Advanced Options */}
                <details className="rounded-2xl bg-white border border-gray-200 p-4 space-y-4">
                  <summary className="cursor-pointer list-none flex items-center justify-between text-xs font-bold text-gray-800 select-none">
                    <span className="flex items-center gap-2">
                      <span>💎 VIP Pack Add-ons & Advanced Options</span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                        Music • Theme • Midnight Unlock
                      </span>
                    </span>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </summary>

                  <div className="pt-3 border-t border-gray-100 space-y-4">
                    {/* Voice Note / Audio Message */}
                    <AudioUploadField
                      label="Voice Note / Audio Message (Optional)"
                      value={dynamicFormData.voiceNote || ""}
                      onChange={(val) => handleDynamicFieldChange("voiceNote", val)}
                    />

                    {/* Per-Link Color Theme & Font Preset */}
                    <div className="space-y-2.5">
                      <label className="block text-xs font-bold text-gray-800 flex items-center gap-1.5 uppercase tracking-wider">
                        <Palette className="w-3.5 h-3.5 text-[#d84b5a]" /> Custom Color & Font Theme
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {LINK_COLOR_THEMES.map((t) => {
                          const active = (dynamicFormData.themePreset || "default") === t.id;
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => handleDynamicFieldChange("themePreset", t.id)}
                              className={`px-2.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 border transition cursor-pointer ${
                                active
                                  ? "border-gray-900 bg-gray-900 text-white shadow-xs"
                                  : "border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100"
                              }`}
                            >
                              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: t.dot }} />
                              <span>{t.label}</span>
                            </button>
                          );
                        })}
                      </div>
                      <select
                        value={dynamicFormData.fontPreset || "default"}
                        onChange={(e) => handleDynamicFieldChange("fontPreset", e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EE95BB]"
                      >
                        {LINK_FONT_PRESETS.map((f) => (
                          <option key={f.id} value={f.id}>
                            Font: {f.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Scheduled Midnight Unlock */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <label className="block text-xs font-bold text-gray-800 flex items-center gap-1.5 uppercase tracking-wider">
                          <Clock className="w-3.5 h-3.5 text-[#d84b5a]" /> Scheduled Unlock (Optional)
                        </label>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              const d = new Date();
                              d.setDate(d.getDate() + 1);
                              d.setHours(0, 0, 0, 0);
                              const localIso = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
                              handleDynamicFieldChange("unlockAt", localIso);
                            }}
                            className="px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-100 text-[#9E1030] text-[10px] font-bold cursor-pointer transition"
                          >
                            🌙 Tonight 12:00 AM
                          </button>
                          {dynamicFormData.unlockAt && (
                            <button
                              type="button"
                              onClick={() => handleDynamicFieldChange("unlockAt", "")}
                              className="px-2 py-1 rounded-full bg-gray-100 text-gray-600 text-[10px] font-semibold cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                      </div>
                      <input
                        type="datetime-local"
                        value={dynamicFormData.unlockAt || ""}
                        onChange={(e) => handleDynamicFieldChange("unlockAt", e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EE95BB]"
                      />
                    </div>
                  </div>
                </details>

                {/* Custom Domain / Editable Prefix (Option 6: No domain purchase needed) */}
                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-gray-800 flex items-center gap-1.5 uppercase tracking-wider">
                      <Globe2 className="w-3.5 h-3.5 text-[#d84b5a]" /> Custom Domain / URL Prefix (Option 6)
                    </label>
                    <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Edit Freely • No Domain Buying Needed
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500">
                    You can freely edit the domain or link prefix for each client (e.g. <code>https://priya.codewithabby.in</code> or <code>{window.location.origin}/p/</code>):
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={customDomainPrefix}
                      onChange={(e) => {
                        setCustomDomainPrefix(e.target.value);
                        if (typeof window !== "undefined") {
                          localStorage.setItem("abby_custom_domain_prefix", e.target.value);
                        }
                      }}
                      placeholder={`${window.location.origin}/p/`}
                      className="flex-1 px-3 py-2 text-xs bg-white border border-gray-200 rounded-xl font-mono focus:outline-none focus:ring-2 focus:ring-[#EE95BB]"
                    />
                    {customDomainPrefix && (
                      <button
                        type="button"
                        onClick={() => {
                          setCustomDomainPrefix("");
                          if (typeof window !== "undefined") {
                            localStorage.removeItem("abby_custom_domain_prefix");
                          }
                        }}
                        className="px-2.5 py-2 text-xs font-semibold text-gray-600 hover:text-gray-900 bg-gray-200/80 rounded-xl transition cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>

                {/* 3. Custom Slug (Optional) */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1.5">
                    Custom Link Slug <span className="text-gray-400 font-normal">(Optional)</span>
                  </label>
                  <div className="flex items-center">
                    <span className="px-3 py-2 bg-gray-100 border border-r-0 border-gray-200 rounded-l-xl text-xs text-gray-500 font-mono">
                      {customDomainPrefix || "/p/"}
                    </span>
                    <input
                      type="text"
                      value={customSlug}
                      onChange={(e) =>
                        setCustomSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, ""))
                      }
                      placeholder="auto-generated if empty"
                      className="w-full px-4 py-2 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-r-xl focus:outline-none focus:ring-2 focus:ring-[#EE95BB] font-mono"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={creating}
                  style={orangeGlowBtnStyle}
                  className="w-full py-3 px-4 rounded-full text-sm font-semibold tracking-wide flex items-center justify-center gap-2 transition disabled:opacity-60 cursor-pointer active:scale-[0.99]"
                >
                  {creating ? (
                    <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" /> Generate Personalized Link
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Success Result Card */}
            {createdLinkResult && (
              <div className="bg-emerald-50 border-2 border-emerald-300 p-5 rounded-3xl shadow-sm">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm mb-1">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  Personalized Link Successfully Created!
                </div>
                <p className="text-xs text-emerald-700 mb-3">
                  For {createdLinkResult.sender_name} ➔ {createdLinkResult.receiver_name}
                </p>

                <div className="bg-white p-3 rounded-xl border border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-3 mb-3">
                  <span className="font-mono text-xs text-gray-800 break-all select-all">
                    {getShareableUrl(createdLinkResult)}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setQrModalLink(createdLinkResult)}
                      className="px-3 py-1.5 rounded-lg bg-pink-100 text-pink-700 text-xs font-semibold hover:bg-pink-200 flex items-center gap-1.5 transition"
                      title="Generate Printable QR Card"
                    >
                      <QrCode className="w-3.5 h-3.5" /> Printable QR
                    </button>
                    <button
                      onClick={() => handleWhatsAppShare(createdLinkResult)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 flex items-center gap-1.5 transition shadow-xs"
                      title="Share directly to WhatsApp"
                    >
                      <Share2 className="w-3.5 h-3.5" /> WhatsApp
                    </button>
                    <button
                      onClick={() => handleCopy(createdLinkResult)}
                      className="px-3 py-1.5 rounded-lg bg-[#d84b5a] text-white text-xs font-semibold hover:bg-[#c33d4b] flex items-center gap-1.5 transition shadow-sm"
                    >
                      {copiedSlug === createdLinkResult.slug ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Copy Link
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => openInAppPreview(getShareableUrl(createdLinkResult), createdLinkResult.receiver_name || "Preview")}
                      className="px-3 py-1.5 rounded-lg border border-gray-300 text-gray-700 text-xs font-semibold hover:bg-gray-50 flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Test Open
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => setCreatedLinkResult(null)}
                  className="text-xs text-emerald-800 hover:underline font-semibold"
                >
                  Create another link
                </button>
              </div>
            )}
          </div>
        )}

        {/* ============================================================================== */}
        {/* TAB 3: REGISTERED TEMPLATES CATALOG                                            */}
        {/* ============================================================================== */}
        {activeTab === "templates" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <h2
                  style={{ color: darkMode ? "#17243A" : "#111827" }}
                  className="text-xl font-bold tracking-tight"
                >
                  Template Registry ({templates.length})
                </h2>
                <p
                  style={{ color: darkMode ? "#64748B" : "#6b7280" }}
                  className="text-xs"
                >
                  All {templates.length} website templates registered in CodeWithAbby engine.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {templates.map((tpl) => (
                <div
                  key={tpl.id}
                  style={glassCardStyle}
                  className="border shadow-sm overflow-hidden flex flex-col justify-between"
                >
                  <div className="relative h-44 bg-gray-100 overflow-hidden group">
                    <img
                      src={tpl.thumbnailUrl || templateThumbnails[tpl.id]}
                      alt={tpl.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      onError={(e) => {
                        if (tpl.id && templateThumbnails[tpl.id] && e.target.src !== templateThumbnails[tpl.id]) {
                          e.target.src = templateThumbnails[tpl.id];
                        } else {
                          e.target.style.opacity = "0.7";
                        }
                      }}
                    />
                    <div className="absolute top-3 right-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500 text-white shadow-sm">
                        Active
                      </span>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h3 className="font-bold text-gray-900 text-sm">{tpl.name}</h3>
                        <span className="text-[10px] font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
                          {tpl.id}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 line-clamp-2 mb-3">{tpl.tagline}</p>
                    </div>

                    <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                      {tpl.liveUrl ? (
                        <button
                          type="button"
                          onClick={() => openInAppPreview(tpl.liveUrl, tpl.name)}
                          className="text-xs font-semibold text-[#d84b5a] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> Open Website
                        </button>
                      ) : (
                        <span className="text-[11px] text-gray-400">Internal React</span>
                      )}

                      <button
                        onClick={() => {
                          setSelectedTemplate(tpl.id);
                          setDynamicFormData(tpl.defaultData ? { ...tpl.defaultData } : { senderName: "", receiverName: "" });
                          setCustomSlug("");
                          setCreatedLinkResult(null);
                          setActiveTab("create");
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#d84b5a] hover:bg-[#c33d4b] text-white text-xs font-semibold transition"
                      >
                        Use Template
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================================== */}
        {/* TAB 4B: UPI PAYMENT SCREENSHOTS & CUSTOMER LEADS CRM                           */}
        {/* ============================================================================== */}
        {activeTab === "payments" && (
          <PaymentsLeadsPanel
            orders={orders}
            darkMode={darkMode}
            glassCardStyle={glassCardStyle}
            onMarkCompleted={handleToggleOrderStatus}
          />
        )}

        {/* ============================================================================== */}
        {/* TAB 4C: REFERRAL & PROMO CODE MANAGER                                          */}
        {/* ============================================================================== */}
        {activeTab === "referrals" && (
          <ReferralCodesPanel
            darkMode={darkMode}
            glassCardStyle={glassCardStyle}
            primaryGlowBtnStyle={primaryGlowBtnStyle}
          />
        )}

        {/* ============================================================================== */}
        {/* TAB 4: BUSINESS ANALYTICS & CSV EXPORT (#3)                                    */}
        {/* ============================================================================== */}
        {activeTab === "analytics" && (
          <AnalyticsPanel
            orders={orders}
            links={links}
            darkMode={darkMode}
            glassCardStyle={glassCardStyle}
          />
        )}

        {/* ============================================================================== */}
        {/* TAB 5: SYSTEM, CDN & ALERTS SETTINGS (CLEAN SEPARATION)                        */}
        {/* ============================================================================== */}
        {activeTab === "settings" && (
          <div className="space-y-4">
            <div style={glassCardStyle} className="p-5 border space-y-4">
              <h2 className="text-lg font-bold font-['Playfair_Display']" style={{ color: darkMode ? "#17243A" : "#111827" }}>
                System, CDN & Notification Controls
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white/80 border border-gray-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                      <Database className="w-4 h-4 text-emerald-600" /> Media Storage CDN
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${cdnStatus.ready ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                      {cdnStatus.ready ? "CDN Bucket Ready" : "Compressed Fallback"}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">{cdnStatus.reason}</p>
                </div>

                <div className="p-4 rounded-2xl bg-white/80 border border-gray-200 space-y-2.5">
                  <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-[#d84b5a]" /> Order Sound & Alerts
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = !soundEnabled;
                        setSoundEnabled(next);
                        if (next) playOrderChime();
                      }}
                      className="px-3 py-1.5 rounded-full border border-gray-200 bg-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-600" /> : <VolumeX className="w-3.5 h-3.5 text-gray-400" />}
                      {soundEnabled ? "Sound: ON" : "Sound: MUTED"}
                    </button>
                    <button
                      type="button"
                      onClick={requestNotificationPermission}
                      className="px-3 py-1.5 rounded-full bg-gray-900 text-white text-xs font-semibold cursor-pointer"
                    >
                      {notifPermission === "granted" ? "Re-sync Push Alerts" : "Enable Push Alerts"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Footer Credit */}
        <footer className="pt-8 pb-4 text-center text-xs text-gray-400 border-t border-[#f1dede]">
          <span>Created by </span>
          <a
            href="https://codewithabby-portfolio.vercel.app/templates"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#d84b5a] hover:underline"
          >
            CodeWithAbby
          </a>
        </footer>
      </main>

      {/* ============================================================================== */}
      {/* IN-APP TEMPLATE VIEWER (BACK BUTTON RETURNS CLEANLY TO ADMIN)                  */}
      {/* ============================================================================== */}
      {inAppPreview && (
        <div className="fixed inset-0 z-[100] bg-white flex flex-col">
          <div className="h-12 px-3 sm:px-4 bg-white/95 backdrop-blur-md border-b border-gray-200 flex items-center justify-between gap-2 shrink-0 shadow-2xs">
            <button
              type="button"
              onClick={closeInAppPreview}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold transition cursor-pointer active:scale-95"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin
            </button>
            <span className="text-xs font-semibold text-gray-700 truncate max-w-[45%]">
              {inAppPreview.title}
            </span>
            <a
              href={inAppPreview.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-gray-200 hover:bg-gray-50 text-gray-600 text-[11px] font-semibold transition"
              title="Open in External Browser"
            >
              <ExternalLink className="w-3 h-3" /> Browser
            </a>
          </div>
          <iframe
            src={inAppPreview.url}
            title={inAppPreview.title}
            className="w-full flex-1 border-0 bg-white"
            allow="autoplay; fullscreen"
          />
        </div>
      )}

      {/* ============================================================================== */}
      {/* QR PRINTABLE CARD MODAL                                                        */}
      {/* ============================================================================== */}
      {qrModalLink && (
        <QrCardModal
          link={qrModalLink}
          url={getShareableUrl(qrModalLink)}
          onClose={() => setQrModalLink(null)}
        />
      )}

      {/* ============================================================================== */}
      {/* BRANDED ORDER RECEIPT MODAL                                                    */}
      {/* ============================================================================== */}
      {receiptOrder && (
        <OrderReceiptModal
          order={receiptOrder.order}
          liveUrl={receiptOrder.liveUrl}
          onClose={() => setReceiptOrder(null)}
        />
      )}

      {/* ============================================================================== */}
      {/* EDIT MODAL                                                                     */}
      {/* ============================================================================== */}
      {editingLink && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-3xl p-6 shadow-2xl border border-[#f1dede] max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-gray-900 mb-1 font-['Playfair_Display']">
              Edit Personalized Link
            </h3>
            <p className="text-xs text-gray-500 mb-4 font-mono">/p/{editingLink.slug}</p>

            <form key={editingLink.id} onSubmit={handleSaveEdit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Recipient Name
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.receiver_name || editFormData.receiverName || ""}
                  onChange={(e) =>
                    setEditFormData((p) => ({
                      ...p,
                      receiver_name: e.target.value,
                      receiverName: e.target.value
                    }))
                  }
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EE95BB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Sender Name
                </label>
                <input
                  type="text"
                  value={editFormData.sender_name || editFormData.senderName || ""}
                  onChange={(e) =>
                    setEditFormData((p) => ({
                      ...p,
                      sender_name: e.target.value,
                      senderName: e.target.value
                    }))
                  }
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EE95BB]"
                />
              </div>

              {/* Dynamic fields from template definition */}
              {getTemplate(editingLink.template_id)?.supportedFields?.map((f) => {
                if (f.key === "receiverName" || f.key === "senderName") return null;
                return (
                  <div key={f.key}>
                    {f.type === "image" ? (
                      <ImageUploadField
                        label={f.label}
                        value={editFormData[f.key] || ""}
                        onChange={(val) =>
                          setEditFormData((p) => ({ ...p, [f.key]: val }))
                        }
                        required={f.required}
                      />
                    ) : f.type === "textarea" ? (
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          {f.label}
                        </label>
                        <textarea
                          rows={4}
                          value={editFormData[f.key] || ""}
                          onChange={(e) =>
                            setEditFormData((p) => ({ ...p, [f.key]: e.target.value }))
                          }
                          placeholder={f.placeholder}
                          className="w-full px-3.5 py-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EE95BB] resize-y"
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          {f.label}
                        </label>
                        <input
                          type="text"
                          value={editFormData[f.key] || ""}
                          onChange={(e) =>
                            setEditFormData((p) => ({ ...p, [f.key]: e.target.value }))
                          }
                          placeholder={f.placeholder}
                          className="w-full px-3.5 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#EE95BB]"
                        />
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Per-Link Color Theme & Font Preset (#13) */}
              <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200 space-y-2">
                <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1">
                  <Palette className="w-3.5 h-3.5 text-[#d84b5a]" /> Color & Font Theme
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {LINK_COLOR_THEMES.map((t) => {
                    const active = (editFormData.themePreset || "default") === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setEditFormData((p) => ({ ...p, themePreset: t.id }))}
                        className={`px-2 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 border transition cursor-pointer ${
                          active
                            ? "border-gray-900 bg-gray-900 text-white"
                            : "border-gray-200 bg-white text-gray-700"
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: t.dot }} />
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>
                <select
                  value={editFormData.fontPreset || "default"}
                  onChange={(e) => setEditFormData((p) => ({ ...p, fontPreset: e.target.value }))}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-xl focus:outline-none"
                >
                  {LINK_FONT_PRESETS.map((f) => (
                    <option key={f.id} value={f.id}>
                      Font: {f.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingLink(null)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#d84b5a] hover:bg-[#c33d4b] rounded-xl shadow-xs transition disabled:opacity-60"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================================== */}
      {/* DELETE CONFIRMATION MODAL                                                      */}
      {/* ============================================================================== */}
      {deletingLink && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-sm w-full rounded-3xl p-6 shadow-2xl border border-red-100 text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">Delete this link?</h3>
            <p className="text-xs text-gray-500 mb-6">
              Are you sure you want to delete{" "}
              <code className="font-mono text-red-600">/p/{deletingLink.slug}</code>? This action
              cannot be undone.
            </p>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeletingLink(null)}
                className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteConfirm}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-sm transition disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Yes, Delete Link"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================================== */}
      {/* FULLSCREEN PHOTO LIGHTBOX MODAL                                                */}
      {/* ============================================================================== */}
      {selectedPhotoModal && (
        <div
          onClick={() => setSelectedPhotoModal(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 cursor-zoom-out"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl max-h-[92vh] w-full bg-neutral-900 rounded-3xl p-4 border border-white/20 shadow-2xl flex flex-col items-center cursor-default"
          >
            <div className="w-full flex items-center justify-between pb-3 mb-2 border-b border-white/10 text-white">
              <span className="text-xs font-mono font-medium truncate max-w-xs sm:max-w-md">
                {selectedPhotoModal.name}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={selectedPhotoModal.url}
                  download={selectedPhotoModal.name || "customer-photo.jpg"}
                  className="px-3 py-1.5 rounded-xl bg-[#d84b5a] hover:bg-[#c33d4b] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Download Full Photo
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedPhotoModal(null)}
                  className="p-1.5 rounded-full bg-white/10 text-neutral-300 hover:text-white hover:bg-white/20 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="max-h-[75vh] w-full overflow-hidden rounded-2xl flex items-center justify-center bg-black/50 p-2">
              <img
                src={selectedPhotoModal.url}
                alt={selectedPhotoModal.name}
                className="max-h-[72vh] max-w-full object-contain rounded-xl shadow-lg"
              />
            </div>
          </div>
        </div>
      )}

      {/* ============================================================================== */}
      {/* PWA APP DOWNLOAD & INSTALL INSTRUCTIONS MODAL                                 */}
      {/* ============================================================================== */}
      {showInstallGuideModal && (
        <div
          onClick={() => setShowInstallGuideModal(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#f1dede] space-y-5 cursor-default"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#d84b5a] to-[#c43343] text-white flex items-center justify-center shadow-sm">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Install Admin App</h3>
                  <p className="text-[11px] text-gray-500">Download & install as a native phone/desktop app</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDismissInstallModal}
                className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-gray-700">
              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200/70">
                <p className="font-bold text-gray-900 flex items-center gap-1.5 mb-1 text-sm">
                  <span>📱</span> Android Phone / Chrome:
                </p>
                <p className="text-gray-600">
                  In Chrome, tap the <b>three-dot menu (⋮)</b> at the top-right and select <b>"Install App"</b> or <b>"Add to Home Screen"</b>.
                </p>
              </div>

              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200/70">
                <p className="font-bold text-gray-900 flex items-center gap-1.5 mb-1 text-sm">
                  <span>🍏</span> iPhone / iPad (Safari):
                </p>
                <p className="text-gray-600">
                  In Safari, tap the <b>Share icon (📤)</b> at the bottom and choose <b>"Add to Home Screen" (➕)</b> from the list.
                </p>
              </div>

              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200/70">
                <p className="font-bold text-gray-900 flex items-center gap-1.5 mb-1 text-sm">
                  <span>💻</span> Laptop / Desktop (Chrome / Edge):
                </p>
                <p className="text-gray-600">
                  Click the <b>Install App (💻 / ⬇️)</b> icon on the right side of the browser address bar.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDismissInstallModal}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#d84b5a] to-[#c43343] text-white font-bold text-xs shadow-md hover:opacity-95 transition cursor-pointer"
            >
              Theek Hai, Samajh Gaya! 👍
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
