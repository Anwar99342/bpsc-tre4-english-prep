import { Check, Copy, ExternalLink, Share2, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { getShareableAppUrl } from '../services/pwa';

interface ShareAppModalProps {
  onClose: () => void;
}

export function ShareAppModal({ onClose }: ShareAppModalProps) {
  const shareUrl = getShareableAppUrl();
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);

  const shareText = `Prepare for BPSC TRE-4 English (Class 6–8 & 9–10) on BPSC TRE-4 English Prep — free, no login, works offline. Open in Chrome & Add to Home screen: ${shareUrl}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setShareNote('App link copied! Paste it in WhatsApp, SMS, or Telegram to open on another phone.');
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      const input = document.getElementById('share-app-url-input') as HTMLInputElement | null;
      if (input) {
        input.select();
        document.execCommand('copy');
        setCopied(true);
        setShareNote('App link copied to clipboard.');
      }
    }
  };

  const handleNativeShare = async () => {
    if (!('share' in navigator)) return;
    try {
      await navigator.share({
        title: 'BPSC TRE-4 English Prep',
        text: 'BPSC TRE-4 English Prep (Class 6–8 & 9–10) — Open in Android Chrome and tap Add to Home Screen to install:',
        url: shareUrl,
      });
    } catch {
      // User dismissed native share sheet
    }
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-app-modal-title"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(10, 20, 40, 0.55)',
        zIndex: 60,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        className="card stack-md"
        style={{ width: '100%', maxWidth: 480, boxShadow: 'var(--shadow-md)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="card-header" style={{ marginBottom: 0 }}>
          <div>
            <h2
              id="share-app-modal-title"
              className="card-title"
              style={{ display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <Share2 size={18} color="var(--color-primary)" />
              Share &amp; Install on Another Mobile
            </h2>
            <p className="card-subtitle">
              Send this free link to open and install BPSC TRE-4 English Prep on any phone
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={onClose}
            aria-label="Close share dialog"
          >
            <X size={16} />
          </button>
        </div>

        <div>
          <label
            htmlFor="share-app-url-input"
            style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: 6 }}
          >
            Official App Link (HTTPS)
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              id="share-app-url-input"
              type="text"
              readOnly
              className="input"
              value={shareUrl}
              onFocus={(e) => e.currentTarget.select()}
              style={{ fontSize: '0.84rem' }}
            />
            <button type="button" className="btn btn-primary" onClick={handleCopy}>
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        {shareNote && (
          <div className="alert alert-success" style={{ padding: '8px 12px', fontSize: '0.82rem' }}>
            <span>{shareNote}</span>
          </div>
        )}

        <div className="row-wrap">
          {typeof navigator !== 'undefined' && 'share' in navigator && (
            <button type="button" className="btn btn-primary" onClick={handleNativeShare}>
              <Share2 size={16} /> Share via Phone Apps
            </button>
          )}
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline"
          >
            <ExternalLink size={15} /> Send on WhatsApp
          </a>
        </div>

        <div
          style={{
            padding: 12,
            borderRadius: 'var(--radius-sm)',
            background: 'var(--color-surface-muted)',
            border: '1px solid var(--color-border)',
            fontSize: '0.82rem',
          }}
        >
          <div
            style={{
              fontWeight: 700,
              marginBottom: 6,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              color: 'var(--color-navy-900)',
            }}
          >
            <Smartphone size={15} /> How to Install on the Second Phone (Android Chrome):
          </div>
          <ol style={{ margin: 0, paddingLeft: 18 }}>
            <li>Open the shared link in Google Chrome on the other mobile.</li>
            <li>
              Tap <strong>Install App</strong> at the top, or tap Chrome&apos;s{' '}
              <strong>⋮ menu → Add to Home screen → Install</strong>.
            </li>
            <li>Wait 2–3 seconds for <strong>Cached Offline</strong> so practice works offline too.</li>
          </ol>
          <div className="muted" style={{ marginTop: 8, fontSize: '0.76rem' }}>
            Each phone saves its own bookmarks, mistakes, and test history locally.
          </div>
        </div>
      </div>
    </div>
  );
}
