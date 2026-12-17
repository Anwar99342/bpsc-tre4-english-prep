import { AlertTriangle, CheckCircle2, FileText } from 'lucide-react';
import {
  INFERRED_TOPIC_MAPS,
  OFFICIAL_NOTIFICATION_SUMMARY,
  OFFICIAL_SYLLABUS_STATEMENTS,
} from '../data/syllabusData';
import type { ExamRulesConfig } from '../types/exam';

interface ResourcesViewProps {
  rulesConfig: ExamRulesConfig;
}

export function ResourcesView({ rulesConfig }: ResourcesViewProps) {
  return (
    <div className="stack-lg">
      <div className="card stack-md">
        <div className="card-header">
          <div>
            <h1 className="card-title">Official Exam Rules &amp; Syllabus Reference</h1>
            <p className="card-subtitle">
              Primary Authority: {OFFICIAL_NOTIFICATION_SUMMARY.advertisementNumber} (Dated{' '}
              {OFFICIAL_NOTIFICATION_SUMMARY.advertisementDate})
            </p>
          </div>
          <span className="badge badge-primary">Verified from Official Notification</span>
        </div>

        <div className="grid-2">
          <div className="card" style={{ background: 'var(--color-surface-muted)' }}>
            <h3 className="card-title" style={{ fontSize: '0.95rem', marginBottom: 8 }}>
              <CheckCircle2 size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              Confirmed Pattern (Advt. 15/2026, pp. 13–16)
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.86rem' }}>
              <li>
                <strong>Structure:</strong> Part-I Language (30) + Part-II GS (40) + Part-III
                English (80) = <strong>150 Qs / 150 Marks</strong>.
              </li>
              <li>
                <strong>Duration:</strong> <strong>2 Hours 30 Minutes</strong> (Single-stage MCQ, No
                Interview, No Re-evaluation).
              </li>
              <li>
                <strong>Options:</strong> (A)–(D) answers; <strong>(E) mandatory skip</strong> (0
                penalty). Unselected blank (none of A–E marked) incurs <strong>-1/3 mark</strong>.
              </li>
              <li>
                <strong>Part-II &amp; Part-III Negative Marking:</strong> <strong>-1/3 mark</strong>{' '}
                per wrong answer (Merit calculated on 120 marks).
              </li>
              <li>
                <strong>Part-I Qualifying:</strong> Minimum <strong>30%</strong> (kept separate from
                overall category cutoffs: UR 40%, BC 36.5%, EBC 34%, SC/ST/Women/PwBD 32%).
              </li>
            </ul>
          </div>

          <div className="card" style={{ background: 'var(--color-warning-soft)' }}>
            <h3 className="card-title" style={{ fontSize: '0.95rem', marginBottom: 8 }}>
              <AlertTriangle size={15} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              Pending / Rejected Items
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.86rem' }}>
              <li>
                <strong>Part-I Negative Marking:</strong>{' '}
                <code>{rulesConfig.partScoring.partI.negativeMarkingStatus}</code> — not auto-applied.
              </li>
              <li>
                <strong>Part-I English/Hindi Split:</strong>{' '}
                <code>{rulesConfig.partScoring.partI.englishCountStatus}</code> — configurable.
              </li>
              <li>
                <strong>Category Cutoff Denominator:</strong>{' '}
                <code>{rulesConfig.categoryQualifyingConfig.denominatorStatus}</code> (120 vs 150).
              </li>
              <li>
                <strong>Corrigendum Check:</strong>{' '}
                <code>{rulesConfig.corrigendumVerificationStatus}</code> — {rulesConfig.corrigendumNote}
              </li>
              {OFFICIAL_NOTIFICATION_SUMMARY.rejectedThirdPartyDiscrepancies.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Official Syllabus Statements */}
      <div className="card stack-md">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <FileText size={17} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              Official Syllabus Statements (Strict Verbatim Scope)
            </h2>
            <p className="card-subtitle">{OFFICIAL_SYLLABUS_STATEMENTS.disclosure}</p>
          </div>
          <span className="badge badge-success">Official Only</span>
        </div>

        <div className="grid-2">
          <div className="stack-sm">
            <h3 style={{ margin: 0, fontSize: '0.95rem' }}>Class 6–8 (Middle School)</h3>
            {OFFICIAL_SYLLABUS_STATEMENTS.class6To8.map((row) => (
              <div
                key={row.part}
                className="card"
                style={{ padding: 12, background: 'var(--color-surface-muted)' }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                  {row.part} ({row.questions} Qs)
                </div>
                <p style={{ margin: '4px 0', fontSize: '0.84rem' }}>{row.statement}</p>
                <div style={{ fontSize: '0.74rem', color: 'var(--color-text-muted)' }}>
                  Source: {row.sourcePage}
                </div>
              </div>
            ))}
          </div>

          <div className="stack-sm">
            <h3 style={{ margin: 0, fontSize: '0.95rem' }}>Class 9–10 (Secondary School)</h3>
            {OFFICIAL_SYLLABUS_STATEMENTS.class9To10.map((row) => (
              <div
                key={row.part}
                className="card"
                style={{ padding: 12, background: 'var(--color-surface-muted)' }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                  {row.part} ({row.questions} Qs)
                </div>
                <p style={{ margin: '4px 0', fontSize: '0.84rem' }}>{row.statement}</p>
                <div style={{ fontSize: '0.74rem', color: 'var(--color-text-muted)' }}>
                  Source: {row.sourcePage}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Inferred Topic Maps (Strictly Separated) */}
      <div className="card stack-md">
        <div className="card-header">
          <div>
            <h2 className="card-title">Inferred Topic Maps (For Practice Organization Only)</h2>
            <p className="card-subtitle">{INFERRED_TOPIC_MAPS.disclaimer}</p>
          </div>
          <span className="badge badge-warning">Inferred — Not Official Syllabus</span>
        </div>

        <div className="grid-2">
          <div className="stack-sm">
            <h3 style={{ margin: 0, fontSize: '0.95rem' }}>Class 6–8 Practice Topic Structure</h3>
            {INFERRED_TOPIC_MAPS.class6To8DraftScope.map((u) => (
              <div key={u.unit} className="card" style={{ padding: 12 }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{u.unit}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-primary)', marginTop: 2 }}>
                  {u.topics}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginTop: 4 }}>
                  {u.subtopics}
                </div>
              </div>
            ))}
          </div>

          <div className="stack-sm">
            <h3 style={{ margin: 0, fontSize: '0.95rem' }}>Class 9–10 Practice Topic Structure</h3>
            {INFERRED_TOPIC_MAPS.class9To10DraftScope.map((u) => (
              <div key={u.unit} className="card" style={{ padding: 12 }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{u.unit}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--color-review)', marginTop: 2 }}>
                  {u.topics}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', marginTop: 4 }}>
                  {u.subtopics}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
