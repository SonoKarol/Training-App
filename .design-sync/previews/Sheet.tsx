// Sheet — a bottom sheet / modal drawer. Fixed-overlay (single card mode).
// open={true} to show it; children render in the scrollable body.
import { Sheet } from 'train'

const noop = () => {}

export function Open() {
  return (
    <Sheet open onClose={noop} title="Dettagli esercizio">
      <div className="space-y-3">
        <p className="text-sm text-muted">Panca piana con bilanciere — 4 serie · gruppo Petto.</p>
        <div className="grid grid-cols-3 gap-2">
          <div className="card px-3 py-2 text-center">
            <div className="text-lg font-bold tabular-nums">60</div>
            <div className="text-[10px] text-faint">kg</div>
          </div>
          <div className="card px-3 py-2 text-center">
            <div className="text-lg font-bold tabular-nums">8</div>
            <div className="text-[10px] text-faint">reps</div>
          </div>
          <div className="card px-3 py-2 text-center">
            <div className="text-lg font-bold tabular-nums">90</div>
            <div className="text-[10px] text-faint">rec</div>
          </div>
        </div>
        <button className="btn btn-primary w-full py-2.5">Inizia serie</button>
      </div>
    </Sheet>
  )
}
