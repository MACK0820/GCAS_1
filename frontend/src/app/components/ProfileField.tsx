import { LucideIcon } from 'lucide-react';

interface ProfileFieldProps {
  label: string;
  value: string | undefined;
  icon: LucideIcon;
}

export function ProfileField({ label, value, icon: Icon }: ProfileFieldProps) {
  return (
    <div className="flex items-start gap-3 py-2 border-b border-gray-100 last:border-0">
      <Icon className="w-4 h-4 text-yellow-500 mt-0.5 shrink-0" />
      <div>
        <p className="text-xs text-gray-500 uppercase font-semibold">{label}</p>
        <p className="text-sm text-gray-900">{value || '-'}</p>
      </div>
    </div>
  );
}
