import React from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, footer }) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex justify-center items-center z-50"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div 
        className="bg-white border border-slate-200 rounded-lg shadow-xl w-full max-w-lg m-4 text-slate-900 transform transition-all"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <h3 className="text-xl font-semibold text-blue-700">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-800 text-2xl">&times;</button>
        </div>
        <div className="p-6">
          {children}
        </div>
        {footer && (
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 rounded-b-lg">
                {footer}
            </div>
        )}
      </div>
    </div>
  );
};