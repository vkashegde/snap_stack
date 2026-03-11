'use client';

import { useState } from 'react';
import { ScreenshotData } from '@/utils/zipExporter';
import { MdEdit, MdDelete } from 'react-icons/md';
import ConfirmDialog from './ConfirmDialog';

interface ScreenshotCarouselProps {
  screenshots: ScreenshotData[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  onEdit: (screenshotId: string) => void;
  onDelete?: (screenshotId: string) => void;
  onAdd?: () => void;
}

export default function ScreenshotCarousel({
  screenshots,
  selectedIndex,
  onSelect,
  onEdit,
  onDelete,
  onAdd,
}: ScreenshotCarouselProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [screenshotToDelete, setScreenshotToDelete] = useState<string | null>(null);

  // Always show carousel if there are screenshots, even if just one
  if (screenshots.length === 0) return null;
  
  // Sort screenshots by order to ensure consistent ordering
  const sortedScreenshots = [...screenshots].sort((a, b) => (a.order || 0) - (b.order || 0));

  const handleDeleteClick = (screenshotId: string) => {
    setScreenshotToDelete(screenshotId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (screenshotToDelete && onDelete) {
      onDelete(screenshotToDelete);
    }
    setScreenshotToDelete(null);
  };

  return (
    <div className="flex items-start gap-4 px-6 py-4 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
      <div className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap pt-1">
        {screenshots.length} screenshot{screenshots.length !== 1 ? 's' : ''}
      </div>
      <div className="flex-1 flex gap-3 overflow-x-auto overflow-y-visible pt-4 pb-2">
        {sortedScreenshots.map((screenshot, index) => (
          <div
            key={screenshot.id}
            className={`
              relative flex-shrink-0 w-24 h-24 rounded-lg border-2 overflow-visible cursor-pointer transition-all group
              ${
                selectedIndex === index
                  ? 'border-gray-900 dark:border-gray-100 ring-2 ring-gray-900 dark:ring-gray-100 ring-offset-1'
                  : 'border-gray-300 dark:border-gray-700 hover:border-gray-500 dark:hover:border-gray-500'
              }
            `}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onSelect(index);
            }}
          >
            <div className="w-full h-full overflow-hidden rounded-lg">
              <img
                src={screenshot.imageUrl}
                alt={`Screenshot ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Number badge - top left */}
            <div className="absolute top-1.5 left-1.5 bg-black/80 backdrop-blur-sm text-white text-xs font-semibold w-6 h-6 rounded-md flex items-center justify-center z-10 shadow-sm">
              {index + 1}
            </div>
            
            {/* Delete button - top right corner, always visible, popped out 50% */}
            {onDelete && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteClick(screenshot.id);
                }}
                className="absolute -top-2.5 -right-2.5 w-7 h-7 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white z-20 shadow-md hover:shadow-lg hover:scale-110 transition-all border-2 border-white dark:border-gray-900"
                title="Delete screenshot"
              >
                <MdDelete className="w-4 h-4" />
              </button>
            )}
            
            {/* Edit button - center on hover */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100 rounded-lg">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(screenshot.id);
                }}
                className="w-11 h-11 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-900 dark:text-gray-100 shadow-xl hover:scale-110 transition-transform border border-gray-200 dark:border-gray-700"
                title="Edit screenshot"
              >
                <MdEdit className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>
      {onAdd && (
        <button
          onClick={onAdd}
          className="flex-shrink-0 w-24 h-24 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-700 flex items-center justify-center text-gray-400 dark:text-gray-600 hover:border-gray-500 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-all"
          title="Add screenshot"
        >
          <svg
            className="w-7 h-7"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
        </svg>
      </button>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setScreenshotToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Screenshot"
        message="Are you sure you want to delete this screenshot? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
}
