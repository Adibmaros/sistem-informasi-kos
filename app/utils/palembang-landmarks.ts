export interface PalembangLandmark {
  id: string
  name: string
  category: 'Kampus' | 'LRT'
  lat: number
  lng: number
}

export const PALEMBANG_LANDMARKS: PalembangLandmark[] = [
  { id: 'unsri-bukit', name: 'Unsri Bukit Besar', category: 'Kampus', lat: -2.9852, lng: 104.7327 },
  { id: 'uin-a', name: 'UIN Raden Fatah (Kampus A)', category: 'Kampus', lat: -2.9718, lng: 104.7503 },
  { id: 'uin-jakabaring', name: 'UIN Raden Fatah Jakabaring', category: 'Kampus', lat: -3.0124, lng: 104.7779 },
  { id: 'polsri', name: 'Politeknik Negeri Sriwijaya', category: 'Kampus', lat: -2.9822, lng: 104.7321 },
  { id: 'ump', name: 'Univ. Muhammadiyah Palembang', category: 'Kampus', lat: -2.9961, lng: 104.7695 },
  { id: 'binadarma', name: 'Univ. Bina Darma', category: 'Kampus', lat: -2.9999, lng: 104.7745 },
  { id: 'umdp', name: 'Univ. Multi Data Palembang (UMDP)', category: 'Kampus', lat: -2.9739, lng: 104.7642 },
  { id: 'lrt-ampera', name: 'Stasiun LRT Ampera', category: 'LRT', lat: -2.9906, lng: 104.7634 },
  { id: 'lrt-jakabaring', name: 'Stasiun LRT Jakabaring', category: 'LRT', lat: -3.0177, lng: 104.7885 },
  { id: 'lrt-polresta', name: 'Stasiun LRT Polresta', category: 'LRT', lat: -3.0038, lng: 104.7755 },
  { id: 'lrt-bumi-sriwijaya', name: 'Stasiun LRT Bumi Sriwijaya', category: 'LRT', lat: -2.9776, lng: 104.7458 },
  { id: 'lrt-demang', name: 'Stasiun LRT Demang', category: 'LRT', lat: -2.9669, lng: 104.7376 }
]

export function formatDistance(km: number | null | undefined): string {
  if (km === null || km === undefined || Number.isNaN(km)) return ''
  if (km < 1) {
    return `${Math.round(km * 1000)} m`
  }
  return `${km.toFixed(1).replace('.', ',')} km`
}
