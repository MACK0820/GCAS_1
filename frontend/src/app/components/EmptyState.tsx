import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="text-center py-12 text-gray-400">
      <Icon className="w-12 h-12 mx-auto mb-3" />
      <p className="font-semibold uppercase text-sm">{title}</p>
      {description && <p className="text-xs mt-1">{description}</p>}
      {action && (
        <button
          onClick={action.onClick}
          className="mt-4 bg-yellow-400 hover:bg-yellow-500 text-black font-bold px-4 py-2 rounded uppercase text-xs tracking-wide transition"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
