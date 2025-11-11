

import React, { useState } from 'react';
import type { FAQItem } from '../../types';
import { Modal } from './Modal';

interface AccordionItemProps {
  item: FAQItem;
}

const AccordionItem: React.FC<AccordionItemProps> = ({ item }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-slate-200">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center text-left py-4 px-2 focus:outline-none focus:bg-slate-100 rounded-md transition-colors"
      >
        <span className="font-semibold text-slate-800">{item.question}</span>
        <svg
          className={`w-5 h-5 text-slate-500 transform transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isOpen && (
        <div className="p-4 text-slate-600 bg-slate-50 rounded-b-md">
          <p>{item.answer}</p>
        </div>
      )}
    </div>
  );
};


interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  faqs: FAQItem[] | null;
  isLoading: boolean;
  error: string | null;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose, faqs, isLoading, error }) => {
  
  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center h-64">
          <div className="w-12 h-12 border-4 border-dashed rounded-full animate-spin border-blue-600"></div>
          <p className="text-slate-600 mt-4">Loading FAQs...</p>
        </div>
      );
    }
    
    if (error) {
        return <div className="text-center text-red-600 h-64 flex items-center justify-center">{error}</div>;
    }

    if (!faqs || faqs.length === 0) {
      return <div className="text-center text-slate-500 h-64 flex items-center justify-center">No FAQs found.</div>;
    }

    return (
      <div className="max-h-[60vh] overflow-y-auto pr-2">
        {faqs.map((faq, index) => (
          <AccordionItem key={index} item={faq} />
        ))}
      </div>
    );
  };
  
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Help & FAQs">
      {renderContent()}
    </Modal>
  );
};