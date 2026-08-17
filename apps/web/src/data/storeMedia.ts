export type StoreMediaKind = 'video' | 'photo'

export interface StoreMediaItem {
  src: string
  kind: StoreMediaKind
  alt: string
}

export const storeMedia: StoreMediaItem[] = [
  {
    src: '/instagram/post-1.mp4',
    kind: 'video',
    alt: 'Vídeo da loja Guará Motors Racing',
  },
  {
    src: '/loja/interior.jpg',
    kind: 'photo',
    alt: 'Interior da loja Guará Motors Racing com equipe e moto',
  },
  {
    src: '/loja/fachada.jpg',
    kind: 'photo',
    alt: 'Fachada da Guará Motors Racing com a equipe',
  },
]
