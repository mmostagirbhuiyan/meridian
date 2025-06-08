import React from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
}

const PrivacyModal: React.FC<Props> = ({ open, onClose }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 w-96 max-h-[90vh] overflow-y-auto shadow-xl space-y-4">
        <h3 className="text-lg font-semibold text-white">Privacy Policy</h3>
        <p className="text-slate-300 text-sm">
          This application runs entirely in your browser. We do not collect or store any personal data.
        </p>
        <p className="text-slate-300 text-sm">
          For questions, contact
          {' '}<a className="text-blue-400 hover:underline" href="mailto:multi-fund-model@mmostagirbhuiyan.com">multi-fund-model@mmostagirbhuiyan.com</a>.
        </p>
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-3 py-1 text-sm rounded bg-slate-700 text-slate-200 hover:bg-slate-600"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrivacyModal;
