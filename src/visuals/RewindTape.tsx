import { tokenClass } from './parts/tokens';

// Slide 33: after round 1, both models rewind to the last kept token. "with" is new and not
// read yet; the rejected "in" was read during the check and is forgotten. Static.

export default function RewindTape() {
  return (
    <div className="flex items-start text-body">
      <p className="whitespace-nowrap">
        <span className={tokenClass.prompt}>Every morning I brew a </span>
        <span className={tokenClass.guess}>cup of coffee</span>
      </p>
      <div className="mx-8 flex flex-col items-center">
        <div className="h-[72px] w-[2px] bg-ink" />
        <p className="mt-3 text-small whitespace-nowrap text-ink-muted">read up to here</p>
      </div>
      <p className={tokenClass.big}>with</p>
      <div className="ml-40 flex flex-col items-center">
        <p className={tokenClass.rejected}>in</p>
        <p className="mt-6 text-small text-ink-muted">forgotten</p>
      </div>
    </div>
  );
}
