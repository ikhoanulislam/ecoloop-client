"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

const faqs = [
  {
    question: "What types of waste can I request for collection?",
    answer: "You can select from the active waste categories available on the platform, including any accepted plastic, paper, glass and metal categories."
  },
  {
    question: "How is my collection fee calculated?",
    answer: "The estimated fee uses your estimated weight. The final fee uses the actual weight collected and the unit price saved when you submitted your request."
  },
  {
    question: "How do I request a waste pickup?",
    answer: "Create a customer account, select waste categories, enter estimated quantities and provide your pickup address and preferred schedule."
  },
  {
    question: "Can I cancel my collection request?",
    answer: "Yes. Customers can cancel requests while they are requested, approved or scheduled, before collection begins."
  },
  {
    question: "When do I need to make payment?",
    answer: "Payment becomes available after the operator collects your waste and the system calculates the final collection fee."
  },
  {
    question: "What happens to my waste after collection?",
    answer: "After payment, the operator records recyclable and non-recyclable quantities and completes the waste processing workflow."
  }
];

export default function FAQ() {
  const [active, setActive] = useState<number | null>(0);

  return (
    <section className="mx-auto grid max-w-7xl gap-12 px-5 py-24 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-green-700">
          HAVE QUESTIONS?
        </p>

        <h2 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl">
          Frequently asked questions.
        </h2>

        <p className="mt-5 leading-7 text-slate-600">
          Everything you need to know about waste collection,
          payments and recycling with EcoLoop.
        </p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, index) => (
          <article
            key={faq.question}
            className="overflow-hidden rounded-2xl border border-green-900/10"
          >
            <button
              type="button"
              aria-expanded={active === index}
              aria-controls={`faq-${index}`}
              onClick={() => setActive(active === index ? null : index)}
              className="flex w-full items-center justify-between gap-4 p-5 text-left font-semibold"
            >
              {faq.question}
              {active === index
                ? <Minus className="shrink-0 text-green-800" size={20} />
                : <Plus className="shrink-0 text-green-800" size={20} />
              }
            </button>

            <AnimatePresence initial={false}>
              {active === index && (
                <motion.div
                  id={`faq-${index}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-5 text-sm leading-7 text-slate-600">
                    {faq.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </article>
        ))}
      </div>
    </section>
  );
}
