// ExercisePicker — a Sheet that lists exercises (grouped by muscle) from the
// Dexie store, with search + custom-exercise creation. We seed a few exercises so
// the list is populated. Fixed-overlay (single card mode).
import { ExercisePicker, db } from 'train'

const noop = () => {}

// Seed exercises so useExercises() (a Dexie live query) has data to show.
void db.exercises.bulkPut([
  { id: 'e1', name: 'Panca piana', muscleGroup: 'Petto', type: 'reps' },
  { id: 'e2', name: 'Croci ai cavi', muscleGroup: 'Petto', type: 'reps' },
  { id: 'e3', name: 'Stacco da terra', muscleGroup: 'Schiena', type: 'reps' },
  { id: 'e4', name: 'Trazioni', muscleGroup: 'Schiena', type: 'reps' },
  { id: 'e5', name: 'Squat', muscleGroup: 'Gambe', type: 'reps' },
  { id: 'e6', name: 'Plank', muscleGroup: 'Core', type: 'time', isCustom: true },
])

export function Open() {
  return <ExercisePicker open onClose={noop} onPick={noop} />
}
