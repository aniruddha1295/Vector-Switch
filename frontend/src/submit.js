// submit.js

import { useState } from 'react';
import { Send } from 'lucide-react';
import { shallow } from 'zustand/shallow';
import { useStore } from './store';
import { ResultModal } from './components/ResultModal';

const selector = (state) => ({ nodes: state.nodes, edges: state.edges });

const BACKEND_URL = 'http://localhost:8000';

export const SubmitButton = () => {
    const { nodes, edges } = useStore(selector, shallow);
    const [modalState, setModalState] = useState(null); // { status: 'success' | 'error', result?, errorMessage? }

    const handleSubmit = async () => {
        try {
            const response = await fetch(`${BACKEND_URL}/pipelines/parse`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nodes, edges }),
            });

            if (!response.ok) {
                setModalState({
                    status: 'error',
                    errorMessage: `The server responded with an error (status ${response.status}). Please try again.`,
                });
                return;
            }

            const result = await response.json();
            setModalState({ status: 'success', result });
        } catch (err) {
            setModalState({
                status: 'error',
                errorMessage: 'Could not reach the backend. Make sure it is running and try again.',
            });
        }
    };

    return (
        <div className="flex shrink-0 items-center justify-center border-t-2 border-dashed border-ink/25 bg-paper py-2.5">
            <button
                type="button"
                onClick={handleSubmit}
                className="sketch-border-3 flex items-center gap-2 border-2 border-ink bg-marker-yellow px-6 py-2 font-sketch text-base font-bold text-ink-static shadow-cutout transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-cutout-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-marker-blue focus-visible:ring-offset-2"
            >
                <Send size={16} strokeWidth={2.4} aria-hidden="true" />
                Submit Pipeline
            </button>
            <ResultModal
                isOpen={modalState !== null}
                onClose={() => setModalState(null)}
                status={modalState?.status}
                result={modalState?.result}
                errorMessage={modalState?.errorMessage}
            />
        </div>
    );
}
