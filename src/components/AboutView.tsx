import { Share2, ShieldCheck } from 'lucide-react';

interface AboutViewProps {
  onShareClick?: () => void;
}

export function AboutView({ onShareClick }: AboutViewProps) {
  return (
    <div className="stack-lg">
      <div className="card stack-md">
        <div className="card-header">
          <div>
            <h1 className="card-title">About BPSC TRE-4 English Prep</h1>
            <p className="card-subtitle">Prepare Smart. Practice More. Improve Every Day.</p>
          </div>
          <span className="badge badge-success">
            <ShieldCheck size={13} /> Independent &amp; Zero-Cost
          </span>
        </div>

        <p style={{ margin: 0 }}>
          <strong>BPSC TRE-4 English Prep</strong> is an independent, zero-cost, mobile-first
          examination preparation platform built for Bihar School Teacher Recruitment (TRE-4.0)
          English candidates (Class 6–8 and Class 9–10). It is not affiliated with any coaching
          institute or commercial test brand.
        </p>

        <div className="grid-2">
          <div className="card" style={{ background: 'var(--color-surface-muted)' }}>
            <h2 className="card-title" style={{ fontSize: '0.95rem', marginBottom: 8 }}>
              Student Privacy &amp; Local Storage
            </h2>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.86rem' }}>
              <li>No registration, login, mobile number, email, password, or OTP required.</li>
              <li>
                All progress, bookmarks, mistakes, and test history remain strictly on your device in
                IndexedDB.
              </li>
              <li>
                Data does not sync automatically between devices and can be lost if browser storage
                is cleared — use JSON Backup &amp; Restore regularly.
              </li>
              <li>No global leaderboards or paid subscriptions are included.</li>
            </ul>
          </div>

          <div className="card" style={{ background: 'var(--color-surface-muted)' }}>
            <h2 className="card-title" style={{ fontSize: '0.95rem', marginBottom: 8 }}>
              Accuracy &amp; Provenance Principles
            </h2>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.86rem' }}>
              <li>
                <strong>ORIGINAL PYQ — VERIFIED:</strong> Only shown once both class category and
                official BPSC answer key are verified.
              </li>
              <li>
                <strong>PENDING VERIFICATION:</strong> Unverified original PYQs are never scored.
              </li>
              <li>
                <strong>PYQ-BASED PRACTICE — NOT ORIGINAL PYQ</strong> &amp;{' '}
                <strong>SYLLABUS-BASED PRACTICE:</strong> Clearly labelled draft practice sets
                requiring local Admin approval before entering scored tests.
              </li>
              <li>
                Separate <strong>TRE-4 Official Mock Engine</strong> and{' '}
                <strong>Original PYQ Engine</strong> prevent rule mixing.
              </li>
            </ul>
          </div>
        </div>

        {onShareClick && (
          <div
            className="row-wrap"
            style={{
              justifyContent: 'space-between',
              padding: 12,
              borderRadius: 'var(--radius-sm)',
              background: 'var(--color-surface-muted)',
              border: '1px solid var(--color-border)',
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                Share &amp; Install on Another Mobile Phone
              </div>
              <div className="muted" style={{ fontSize: '0.82rem' }}>
                Copy the app URL or send it via WhatsApp to open and install via Add to Home screen.
              </div>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={onShareClick}>
              <Share2 size={15} /> Share App Link
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
