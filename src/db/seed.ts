import type { Exercise } from '../types'

/** Starter exercise library (slug ids stay stable across installs). */
export const SEED_EXERCISES: Exercise[] = [
  // Petto
  { id: 'panca-piana', name: 'Panca piana con bilanciere', muscleGroup: 'Petto', type: 'reps' },
  { id: 'panca-inclinata-manubri', name: 'Panca inclinata con manubri', muscleGroup: 'Petto', type: 'reps' },
  { id: 'croci-cavi', name: 'Croci ai cavi', muscleGroup: 'Petto', type: 'reps' },
  { id: 'piegamenti', name: 'Piegamenti sulle braccia', muscleGroup: 'Petto', type: 'reps' },
  { id: 'chest-press', name: 'Chest press', muscleGroup: 'Petto', type: 'reps' },

  // Schiena
  { id: 'stacco-terra', name: 'Stacco da terra', muscleGroup: 'Schiena', type: 'reps' },
  { id: 'trazioni', name: 'Trazioni alla sbarra', muscleGroup: 'Schiena', type: 'reps' },
  { id: 'lat-machine', name: 'Lat machine', muscleGroup: 'Schiena', type: 'reps' },
  { id: 'rematore-bilanciere', name: 'Rematore con bilanciere', muscleGroup: 'Schiena', type: 'reps' },
  { id: 'pulley', name: 'Pulley basso', muscleGroup: 'Schiena', type: 'reps' },

  // Gambe
  { id: 'squat', name: 'Squat con bilanciere', muscleGroup: 'Gambe', type: 'reps' },
  { id: 'pressa', name: 'Pressa orizzontale', muscleGroup: 'Gambe', type: 'reps' },
  { id: 'affondi', name: 'Affondi con manubri', muscleGroup: 'Gambe', type: 'reps' },
  { id: 'leg-extension', name: 'Leg extension', muscleGroup: 'Gambe', type: 'reps' },
  { id: 'leg-curl', name: 'Leg curl', muscleGroup: 'Gambe', type: 'reps' },
  { id: 'front-squat', name: 'Front squat', muscleGroup: 'Gambe', type: 'reps' },

  // Glutei
  { id: 'hip-thrust', name: 'Hip thrust', muscleGroup: 'Glutei', type: 'reps' },
  { id: 'ponte-glutei', name: 'Ponte per glutei', muscleGroup: 'Glutei', type: 'reps' },
  { id: 'stacco-rumeno', name: 'Stacco rumeno', muscleGroup: 'Glutei', type: 'reps' },

  // Spalle
  { id: 'lento-avanti', name: 'Lento avanti con bilanciere', muscleGroup: 'Spalle', type: 'reps' },
  { id: 'alzate-laterali', name: 'Alzate laterali', muscleGroup: 'Spalle', type: 'reps' },
  { id: 'shoulder-press-manubri', name: 'Shoulder press con manubri', muscleGroup: 'Spalle', type: 'reps' },
  { id: 'alzate-frontali', name: 'Alzate frontali', muscleGroup: 'Spalle', type: 'reps' },

  // Bicipiti
  { id: 'curl-bilanciere', name: 'Curl con bilanciere', muscleGroup: 'Bicipiti', type: 'reps' },
  { id: 'curl-manubri', name: 'Curl con manubri', muscleGroup: 'Bicipiti', type: 'reps' },
  { id: 'curl-martello', name: 'Curl a martello', muscleGroup: 'Bicipiti', type: 'reps' },

  // Tricipiti
  { id: 'french-press', name: 'French press', muscleGroup: 'Tricipiti', type: 'reps' },
  { id: 'pushdown-cavi', name: 'Pushdown ai cavi', muscleGroup: 'Tricipiti', type: 'reps' },
  { id: 'dips', name: 'Dips alle parallele', muscleGroup: 'Tricipiti', type: 'reps' },

  // Core
  { id: 'plank', name: 'Plank', muscleGroup: 'Core', type: 'time' },
  { id: 'crunch', name: 'Crunch', muscleGroup: 'Core', type: 'reps' },
  { id: 'russian-twist', name: 'Russian twist', muscleGroup: 'Core', type: 'reps' },
  { id: 'leg-raises', name: 'Sollevamento gambe', muscleGroup: 'Core', type: 'reps' },

  // Polpacci
  { id: 'calf-raise', name: 'Calf raise in piedi', muscleGroup: 'Polpacci', type: 'reps' },

  // Cardio
  { id: 'corsa', name: 'Corsa', muscleGroup: 'Cardio', type: 'time' },
  { id: 'cyclette', name: 'Cyclette', muscleGroup: 'Cardio', type: 'time' },
  { id: 'vogatore', name: 'Vogatore', muscleGroup: 'Cardio', type: 'time' },
  { id: 'salto-corda', name: 'Salto con la corda', muscleGroup: 'Cardio', type: 'time' },
  { id: 'burpees', name: 'Burpees', muscleGroup: 'Full Body', type: 'reps' },
]
