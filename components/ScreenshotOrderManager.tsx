'use client';

import { useState } from 'react';
import { ScreenshotData } from '@/utils/zipExporter';

interface ScreenshotOrderManagerProps {
  screenshots: ScreenshotData[];
  maxSlots?: number;
  onOrderChange: (screenshots: ScreenshotData[]) => void;
}

export default function ScreenshotOrderManager({
  screenshots,
  maxSlots = 5,
  onOrderChange,
}: ScreenshotOrderManagerProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const orderedScreenshots = [...screenshots].sort((a, b) => (a.order || 0) - (b.order || 0));
  const slots = Array(maxSlots).fill(null);

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null) return;

    const newScreenshots = [...orderedScreenshots];
    const [removed] = newScreenshots.splice(draggedIndex, 1);
    newScreenshots.splice(targetIndex, 0, removed);

    // Update order numbers
    const updated = newScreenshots.map((s, i) => ({
      ...s,
      order: i + 1,
    }));

    onOrderChange(updated);
    setDraggedIndex(null);
  };

  return (
    <div>
      <h3 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">
        SCREENSHOT ORDER
      </h3>
      <div className="flex gap-2">
        {slots.map((_, index) => {
          const screenshot = orderedScreenshots[index];
          const isEmpty = !screenshot;
          const isCompleted = screenshot && screenshot.order && screenshot.order <= 3;

          return (
            <div
              key={index}
              draggable={!isEmpty}
              onDragStart={() => !isEmpty && handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDrop={(e) => handleDrop(e, index)}
              className={`
                w-14 h-14 rounded-lg border-2 flex items-center justify-center
                transition-all cursor-move
                ${
                  isEmpty
                    ? 'border-dashed border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900'
                    : isCompleted && screenshot.order === 3
                    ? 'border-solid border-green-500 dark:border-green-400 bg-green-500 dark:bg-green-600'
                    : 'border-solid border-purple-500 dark:border-purple-400 bg-purple-500 dark:bg-purple-600'
                }
                ${draggedIndex === index ? 'opacity-50' : ''}
              `}
            >
              {isEmpty ? (
                <div className="text-gray-400 dark:text-gray-600 text-xs">+</div>
              ) : isCompleted && screenshot.order === 3 ? (
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              ) : (
                <div className="text-white font-bold text-lg">{screenshot.order || index + 1}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
