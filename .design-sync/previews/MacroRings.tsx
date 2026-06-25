// MacroRings — daily kcal as a ring + protein/carbs/fat bars, each vs its target.
import { MacroRings } from 'train'

export function Daily() {
  return (
    <div style={{ maxWidth: 440 }}>
      <MacroRings
        kcal={1840}
        protein={120}
        carbs={190}
        fat={58}
        targetKcal={2200}
        targetProtein={150}
        targetCarbs={230}
        targetFat={70}
      />
    </div>
  )
}

export function Compact() {
  return (
    <div style={{ maxWidth: 360 }}>
      <MacroRings
        compact
        kcal={1240}
        protein={88}
        carbs={130}
        fat={40}
        targetKcal={2000}
        targetProtein={140}
        targetCarbs={210}
        targetFat={65}
      />
    </div>
  )
}
