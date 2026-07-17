import { useState } from 'react';

export default function FaqAccordion({ items }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="space-y-3">
      {items.map((item, i) => {
        const open = openIndex === i;
        return (
          <div key={i} className="card !p-0 overflow-hidden">
            <button
              onClick={() => setOpenIndex(open ? -1 : i)}
              className="w-full flex items-center justify-between text-left px-6 py-4"
            >
              <span className="font-semibold text-dark text-sm md:text-base pr-4">{item.q}</span>
              <span className={`text-brand text-xl shrink-0 transition-transform duration-200 ${open ? 'rotate-45' : ''}`}>+</span>
            </button>
            {open && (
              <div className="px-6 pb-5 text-sm text-soft leading-relaxed fade-in-up">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
