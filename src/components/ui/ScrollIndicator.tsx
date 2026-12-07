export function ScrollIndicator() {
  return (
    <div className="flex items-center gap-3">
      <span className="inline-block h-5 w-px bg-grey" aria-hidden="true" />
      <span className="font-mono text-xs tracking-[0.08em] text-silver">Scroll to enter</span>
    </div>
  );
}
