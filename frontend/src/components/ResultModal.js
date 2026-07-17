// ResultModal.js
// Custom result surface for Part 4, replacing window.alert().
// Whiteboard-sketch theme: paper card, ink borders, marker accents.

import { useEffect, useRef } from 'react';
import { CheckCircle2, XCircle, GitBranch, Spline, Workflow } from 'lucide-react';

const StatRow = ({ icon: Icon, label, value, accentClass }) => (
  <div className="flex items-center gap-2 font-body text-sm text-ink">
    <Icon size={16} strokeWidth={2.2} className={accentClass} aria-hidden="true" />
    <span className="text-pencil">{label}</span>
    <span className="ml-auto font-bold">{value}</span>
  </div>
);

export const ResultModal = ({ isOpen, onClose, status, result, errorMessage }) => {
  const closeButtonRef = useRef(null);
  const modalRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isError = status === 'error';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50"
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="result-modal-title"
        onClick={(e) => e.stopPropagation()}
        className={`sketch-border w-[26rem] max-w-[90vw] border-2 bg-paper px-6 py-5 shadow-cutout-lg ${
          isError ? 'border-marker-red' : 'border-ink'
        }`}
      >
        <div className="mb-3 flex items-center gap-2">
          {isError ? (
            <XCircle size={22} strokeWidth={2.2} className="text-marker-red" aria-hidden="true" />
          ) : (
            <CheckCircle2 size={22} strokeWidth={2.2} className="text-marker-green" aria-hidden="true" />
          )}
          <h2 id="result-modal-title" className="font-sketch text-lg font-bold text-ink">
            {isError ? 'Submission Failed' : 'Pipeline Submitted'}
          </h2>
        </div>

        {isError ? (
          <p className="font-body text-sm text-marker-red">{errorMessage}</p>
        ) : (
          <div className="flex flex-col gap-2.5">
            <StatRow icon={Workflow} label="Nodes" value={result?.num_nodes} accentClass="text-marker-blue" />
            <StatRow icon={Spline} label="Edges" value={result?.num_edges} accentClass="text-marker-blue" />
            <StatRow
              icon={GitBranch}
              label="Is it a DAG?"
              value={result?.is_dag ? 'Yes' : 'No'}
              accentClass={result?.is_dag ? 'text-marker-green' : 'text-marker-red'}
            />
            {!result?.is_dag && (
              <p className="mt-1 font-body text-xs text-pencil">
                Your pipeline contains a cycle — data would loop forever. Remove a connection to make it acyclic.
              </p>
            )}
          </div>
        )}

        <button
          ref={closeButtonRef}
          onClick={onClose}
          className="sketch-border-2 mt-4 border-2 border-ink bg-card px-4 py-1.5 font-sketch text-sm font-bold text-ink shadow-cutout-sm transition-transform hover:-translate-y-0.5 hover:bg-marker-yellow/40 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-marker-blue focus-visible:ring-offset-2"
        >
          Close
        </button>
      </div>
    </div>
  );
};
