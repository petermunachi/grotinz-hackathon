// app/components/Accordion.tsx
"use client"; // This component needs client-

import React, { useState } from "react";

import AccordionItem from "./AccordionItem";

export interface AccordionData {
  id: string;
  title: string;
  content: React.ReactNode;
}

interface AccordionProps {
  items: AccordionData[];
  defaultOpenId?: string | null;
}

const Accordion: React.FC<AccordionProps> = ({ items, defaultOpenId = null }) => {
  // State to track the currently open accordion item
  const [openId, setOpenId] = useState<string | null>(defaultOpenId);

  const handleToggle = (id: string) => {
    // If the clicked item is already open, close it. Otherwise, open it.
    setOpenId(openId === id ? null : id);
  };

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <AccordionItem
          key={item.id}
          id={item.id}
          title={item.title}
          isOpen={openId === item.id}
          onClick={() => handleToggle(item.id)}
        >
          {item.content}
        </AccordionItem>
      ))}
    </div>
  );
};

export default Accordion;
