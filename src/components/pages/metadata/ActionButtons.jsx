import React from 'react';

export default function ActionButtons({
    enrichEnabled,
    postEnrichEnabled,
    onEnrich,
    onCopyEnrich,
    onSave,
    onCancel
}) {
    return (
        <div
            style={{
                display: 'flex',
                gap: 16,
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: 20,

            }}
        >
            <button
                style={{
                    background: enrichEnabled ? '#e69d49ff' : '#bfc7d1',
                    color: "white",
                    border: 'none',
                    borderRadius: 6,
                    fontWeight: 600,
                    fontSize: 16,
                    padding: '8px 18px',
                    minWidth: 140,
                    cursor: enrichEnabled ? 'pointer' : 'not-allowed'
                }}
                onClick={onEnrich}
                disabled={!enrichEnabled}
            >
                Enrich Metadata using LLM
            </button>
            <button
                style={{
                    background: postEnrichEnabled ? '#3578e5' : '#bfc7d1',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 6,
                    fontWeight: 600,
                    fontSize: 16,
                    padding: '8px 18px',
                    minWidth: 180,
                    cursor: postEnrichEnabled ? 'pointer' : 'not-allowed'
                }}
                onClick={onCopyEnrich}
                disabled={!postEnrichEnabled}
            >
                Copy Enrich Metadata
            </button>
            <button
                style={{
                    background: postEnrichEnabled ? '#4caf50' : '#bfc7d1',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 6,
                    fontWeight: 600,
                    fontSize: 16,
                    padding: '8px 18px',
                    minWidth: 100,
                    cursor: postEnrichEnabled ? 'pointer' : 'not-allowed'
                }}
                onClick={onSave}
                disabled={!postEnrichEnabled}
            >
                Save
            </button>
            <button
                style={{
                    background: postEnrichEnabled ? '#da3a3aff' : '#bfc7d1',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 6,
                    fontWeight: 600,
                    fontSize: 16,
                    padding: '8px 18px',
                    minWidth: 100,
                    cursor: postEnrichEnabled ? 'pointer' : 'not-allowed'
                }}
                onClick={onCancel}
                disabled={!postEnrichEnabled}
            >
                Cancel
            </button>
        </div>
    );
}