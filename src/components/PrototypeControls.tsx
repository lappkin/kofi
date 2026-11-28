import { SCENARIO_LABELS, type PrototypeScenario } from '@/data/mockData';
import { usePrototype } from '@/state/PrototypeContext';

const SCENARIOS = Object.keys(SCENARIO_LABELS) as PrototypeScenario[];

export function PrototypeControls() {
  const { navVariant, setNavVariant, scenario, setScenario } = usePrototype();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-3">
      <div className="pointer-events-auto flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-white/95 px-3 py-2 shadow-card backdrop-blur">
        <p className="text-[11px] font-medium text-muted">Navigation: Vertical / Horizontal</p>
        <div className="flex rounded-lg bg-bg p-0.5 text-[12px]" role="group" aria-label="Navigation variant">
          <button
            type="button"
            className={`rounded-md px-2.5 py-1 ${navVariant === 'vertical' ? 'bg-white font-semibold text-brand shadow-sm' : 'text-muted'}`}
            onClick={() => setNavVariant('vertical')}
          >
            Vertical
          </button>
          <button
            type="button"
            className={`rounded-md px-2.5 py-1 ${navVariant === 'horizontal' ? 'bg-white font-semibold text-brand shadow-sm' : 'text-muted'}`}
            onClick={() => setNavVariant('horizontal')}
          >
            Horizontal
          </button>
        </div>
        <span className="hidden h-5 w-px bg-border sm:block" />
        <label className="flex items-center gap-2 text-[11px] font-medium text-muted">
          Prototype scenario
          <select
            className="rounded-md border border-border bg-white px-2 py-1 text-[12px] font-normal text-ink"
            value={scenario}
            onChange={(e) => setScenario(e.target.value as PrototypeScenario)}
          >
            {SCENARIOS.map((key) => (
              <option key={key} value={key}>
                {SCENARIO_LABELS[key]}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
