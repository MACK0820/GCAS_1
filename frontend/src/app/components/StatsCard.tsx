interface StatsCardProps {
  label: string;
  value: number | string;
  variant?: 'default' | 'primary' | 'success' | 'info';
  isLoading?: boolean;
}

export function StatsCard({
  label,
  value,
  variant = 'default',
  isLoading = false,
}: StatsCardProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return 'border-yellow-400 bg-yellow-50';
      case 'success':
        return 'border-green-400 bg-green-50';
      case 'info':
        return 'border-blue-400 bg-blue-50';
      default:
        return 'border-gray-300 bg-white';
    }
  };

  if (isLoading) {
    return (
      <div className={`${getVariantStyles()} border-2 rounded-lg shadow p-4 text-center animate-pulse`}>
        <div className="h-8 bg-gray-200 rounded w-12 mx-auto mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-20 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className={`${getVariantStyles()} border-2 rounded-lg shadow p-4 text-center`}>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-xs uppercase text-gray-600 font-semibold">{label}</p>
    </div>
  );
}
