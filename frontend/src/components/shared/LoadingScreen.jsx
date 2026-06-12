export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-surface-900 flex items-center justify-center z-50">
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-2 border-surface-700" />
          <div className="absolute inset-0 rounded-full border-2 border-t-primary-500 animate-spin" />
        </div>
        <span className="font-display text-slate-400 text-sm tracking-wider uppercase">Loading</span>
      </div>
    </div>
  );
}
