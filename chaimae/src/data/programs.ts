// Contenu des programmes sport. Ajoute/modifie les exercices ici, l'UI suit automatiquement.
export type Exercise = { name: string; detail?: string }
export type Program = { title: string; intro?: string; exercises: Exercise[] }

export const PROGRAMS: Record<string, Program> = {
  muscu: { title: 'Musculation', exercises: [] },
  cardio: { title: 'Cardio', exercises: [] },
}

/** Carousel : une entrée par sport. */
export const GROUPS = [
  { id: 'muscu', label: 'Musculation', icon: 'muscu', ids: ['muscu'] },
  { id: 'cardio', label: 'Cardio', icon: 'cardio', ids: ['cardio'] },
]
