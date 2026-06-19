import type { Exercise, Food } from '../types'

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

/** Starter food library — macros per 100 g (slug ids stay stable across installs). */
export const SEED_FOODS: Food[] = [
  // Proteici
  { id: 'petto-pollo', name: 'Petto di pollo', category: 'Proteici', kcal: 165, protein: 31, carbs: 0, fat: 3.6 },
  { id: 'fesa-tacchino', name: 'Fesa di tacchino', category: 'Proteici', kcal: 135, protein: 29, carbs: 0, fat: 1.5 },
  { id: 'uova', name: 'Uova intere', category: 'Proteici', kcal: 143, protein: 13, carbs: 1.1, fat: 9.5 },
  { id: 'albume', name: "Albume d'uovo", category: 'Proteici', kcal: 52, protein: 11, carbs: 0.7, fat: 0.2 },
  { id: 'tonno-naturale', name: 'Tonno al naturale', category: 'Proteici', kcal: 116, protein: 26, carbs: 0, fat: 1 },
  { id: 'salmone', name: 'Salmone', category: 'Proteici', kcal: 208, protein: 20, carbs: 0, fat: 13 },
  { id: 'merluzzo', name: 'Merluzzo', category: 'Proteici', kcal: 82, protein: 18, carbs: 0, fat: 0.7 },
  { id: 'manzo-magro', name: 'Manzo magro', category: 'Proteici', kcal: 158, protein: 26, carbs: 0, fat: 5 },
  { id: 'bresaola', name: 'Bresaola', category: 'Proteici', kcal: 151, protein: 32, carbs: 0.5, fat: 2 },
  { id: 'tofu', name: 'Tofu', category: 'Proteici', kcal: 144, protein: 15, carbs: 2, fat: 9 },
  { id: 'gamberi', name: 'Gamberi', category: 'Proteici', kcal: 99, protein: 24, carbs: 0.2, fat: 0.3 },

  // Carboidrati
  { id: 'riso-bianco', name: 'Riso bianco cotto', category: 'Carboidrati', kcal: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  { id: 'riso-integrale', name: 'Riso integrale cotto', category: 'Carboidrati', kcal: 111, protein: 2.6, carbs: 23, fat: 0.9 },
  { id: 'pasta', name: 'Pasta cotta', category: 'Carboidrati', kcal: 158, protein: 5.8, carbs: 31, fat: 0.9 },
  { id: 'pane', name: 'Pane', category: 'Carboidrati', kcal: 265, protein: 9, carbs: 49, fat: 3.2 },
  { id: 'patate', name: 'Patate lesse', category: 'Carboidrati', kcal: 87, protein: 2, carbs: 20, fat: 0.1 },
  { id: 'avena', name: "Fiocchi d'avena", category: 'Carboidrati', kcal: 389, protein: 17, carbs: 66, fat: 7 },
  { id: 'lenticchie', name: 'Lenticchie cotte', category: 'Carboidrati', kcal: 116, protein: 9, carbs: 20, fat: 0.4 },
  { id: 'ceci', name: 'Ceci cotti', category: 'Carboidrati', kcal: 164, protein: 9, carbs: 27, fat: 2.6 },
  { id: 'fagioli', name: 'Fagioli cotti', category: 'Carboidrati', kcal: 127, protein: 9, carbs: 23, fat: 0.5 },
  { id: 'couscous', name: 'Cous cous cotto', category: 'Carboidrati', kcal: 112, protein: 3.8, carbs: 23, fat: 0.2 },

  // Verdura
  { id: 'broccoli', name: 'Broccoli', category: 'Verdura', kcal: 34, protein: 2.8, carbs: 7, fat: 0.4 },
  { id: 'spinaci', name: 'Spinaci', category: 'Verdura', kcal: 23, protein: 2.9, carbs: 3.6, fat: 0.4 },
  { id: 'zucchine', name: 'Zucchine', category: 'Verdura', kcal: 17, protein: 1.2, carbs: 3.1, fat: 0.3 },
  { id: 'pomodori', name: 'Pomodori', category: 'Verdura', kcal: 18, protein: 0.9, carbs: 3.9, fat: 0.2 },
  { id: 'insalata', name: 'Insalata', category: 'Verdura', kcal: 15, protein: 1.4, carbs: 2.9, fat: 0.2 },
  { id: 'carote', name: 'Carote', category: 'Verdura', kcal: 41, protein: 0.9, carbs: 10, fat: 0.2 },

  // Frutta
  { id: 'banana', name: 'Banana', category: 'Frutta', kcal: 89, protein: 1.1, carbs: 23, fat: 0.3 },
  { id: 'mela', name: 'Mela', category: 'Frutta', kcal: 52, protein: 0.3, carbs: 14, fat: 0.2 },
  { id: 'arancia', name: 'Arancia', category: 'Frutta', kcal: 47, protein: 0.9, carbs: 12, fat: 0.1 },
  { id: 'fragole', name: 'Fragole', category: 'Frutta', kcal: 32, protein: 0.7, carbs: 7.7, fat: 0.3 },
  { id: 'mirtilli', name: 'Mirtilli', category: 'Frutta', kcal: 57, protein: 0.7, carbs: 14, fat: 0.3 },
  { id: 'kiwi', name: 'Kiwi', category: 'Frutta', kcal: 61, protein: 1.1, carbs: 15, fat: 0.5 },

  // Latticini
  { id: 'latte-ps', name: 'Latte parz. scremato', category: 'Latticini', kcal: 46, protein: 3.3, carbs: 5, fat: 1.6 },
  { id: 'yogurt-greco', name: 'Yogurt greco 0%', category: 'Latticini', kcal: 59, protein: 10, carbs: 3.6, fat: 0.4 },
  { id: 'yogurt-bianco', name: 'Yogurt bianco intero', category: 'Latticini', kcal: 61, protein: 3.5, carbs: 4.7, fat: 3.3 },
  { id: 'ricotta', name: 'Ricotta', category: 'Latticini', kcal: 174, protein: 11, carbs: 3, fat: 13 },
  { id: 'mozzarella', name: 'Mozzarella', category: 'Latticini', kcal: 253, protein: 18, carbs: 2.2, fat: 19 },
  { id: 'parmigiano', name: 'Parmigiano', category: 'Latticini', kcal: 392, protein: 36, carbs: 0, fat: 28 },
  { id: 'fiocchi-latte', name: 'Fiocchi di latte', category: 'Latticini', kcal: 98, protein: 11, carbs: 3.4, fat: 4.3 },

  // Grassi
  { id: 'olio-oliva', name: 'Olio extravergine', category: 'Grassi', kcal: 884, protein: 0, carbs: 0, fat: 100 },
  { id: 'mandorle', name: 'Mandorle', category: 'Grassi', kcal: 579, protein: 21, carbs: 22, fat: 50 },
  { id: 'noci', name: 'Noci', category: 'Grassi', kcal: 654, protein: 15, carbs: 14, fat: 65 },
  { id: 'burro-arachidi', name: "Burro d'arachidi", category: 'Grassi', kcal: 588, protein: 25, carbs: 20, fat: 50 },
  { id: 'avocado', name: 'Avocado', category: 'Grassi', kcal: 160, protein: 2, carbs: 9, fat: 15 },

  // Bevande
  { id: 'caffe', name: 'Caffè senza zucchero', category: 'Bevande', kcal: 2, protein: 0.1, carbs: 0, fat: 0 },
  { id: 'succo-arancia', name: "Succo d'arancia", category: 'Bevande', kcal: 45, protein: 0.7, carbs: 10, fat: 0.2 },
  { id: 'cola', name: 'Cola', category: 'Bevande', kcal: 42, protein: 0, carbs: 10.6, fat: 0 },
  { id: 'birra', name: 'Birra', category: 'Bevande', kcal: 43, protein: 0.5, carbs: 3.6, fat: 0 },

  // Dolci
  { id: 'cioccolato-fondente', name: 'Cioccolato fondente', category: 'Dolci', kcal: 546, protein: 5, carbs: 61, fat: 31 },
  { id: 'biscotti', name: 'Biscotti', category: 'Dolci', kcal: 460, protein: 7, carbs: 65, fat: 18 },
  { id: 'gelato', name: 'Gelato', category: 'Dolci', kcal: 207, protein: 3.5, carbs: 24, fat: 11 },
  { id: 'miele', name: 'Miele', category: 'Dolci', kcal: 304, protein: 0.3, carbs: 82, fat: 0 },
  { id: 'crema-nocciole', name: 'Crema spalmabile alle nocciole', category: 'Dolci', kcal: 539, protein: 6, carbs: 57, fat: 31 },

  // Altro
  { id: 'whey', name: 'Proteine whey (polvere)', category: 'Altro', kcal: 380, protein: 80, carbs: 8, fat: 6 },
  { id: 'hummus', name: 'Hummus', category: 'Altro', kcal: 166, protein: 8, carbs: 14, fat: 10 },
]
