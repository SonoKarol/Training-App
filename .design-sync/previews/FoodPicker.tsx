// FoodPicker — a Sheet that lists foods (grouped by category) from the Dexie
// store, with search + custom-food creation. We seed a few foods so the list is
// populated. Fixed-overlay (single card mode).
import { FoodPicker, db } from 'train'

const noop = () => {}

// Seed foods so useFoods() (a Dexie live query) has data to show.
void db.foods.bulkPut([
  { id: 'f1', name: 'Petto di pollo', category: 'Proteici', kcal: 165, protein: 31, carbs: 0, fat: 3.6 },
  { id: 'f2', name: 'Uova', category: 'Proteici', kcal: 155, protein: 13, carbs: 1.1, fat: 11 },
  { id: 'f3', name: 'Riso basmati', category: 'Carboidrati', kcal: 350, protein: 7, carbs: 78, fat: 0.9 },
  { id: 'f4', name: 'Avena', category: 'Carboidrati', kcal: 389, protein: 17, carbs: 66, fat: 7 },
  { id: 'f5', name: 'Banana', category: 'Frutta', kcal: 89, protein: 1.1, carbs: 23, fat: 0.3 },
  { id: 'f6', name: 'Yogurt greco', category: 'Latticini', kcal: 59, protein: 10, carbs: 3.6, fat: 0.4 },
])

export function Open() {
  return <FoodPicker open onClose={noop} onPick={noop} />
}
