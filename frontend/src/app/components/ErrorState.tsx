import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="text-center py-12">
      <AlertCircle className="w-12 h-12 mx-auto mb-3 text-red-500" />
      <p className="font-bold uppercase text-sm text-red-700">{title}</p>
      <p className="text-xs text-gray-600 mt-1">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 flex items-center gap-2 mx-auto bg-red-50 hover:bg-red-100 border-2 border-red-300 text-red-700 font-bold px-4 py-2 rounded uppercase text-xs tracking-wide transition"
        >
          <RefreshCw className="w-3 h-3" />
          Try Again
        </button>
      )}
    </div>
  );
}
