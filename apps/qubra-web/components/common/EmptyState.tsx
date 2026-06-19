export function EmptyState({ title, description, icon }: { title: string; description?: string; icon?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center text-gray-500 bg-white rounded-2xl border border-gray-100 shadow-sm">
      <div className="text-4xl mb-4 text-gray-300">{icon || '📁'}</div>
      <h3 className="text-lg font-bold text-gray-800">{title}</h3>
      {description && <p className="mt-2 text-sm max-w-sm">{description}</p>}
    </div>
  );
}
