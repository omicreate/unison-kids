export type BallColor = 'white' | 'yellow' | 'coral' | 'sky'
export type BallMood = 'happy' | 'pop' | 'proud' | 'yawn' | 'sleep'

export interface BallPalette {
  id: BallColor
  name: string
  fill: string
  shade: string
  stroke: string
  noteIndex: number
}

export const BALL_PALETTES: Record<BallColor, BallPalette> = {
  white: { id: 'white', name: 'しろ', fill: '#FFFFFF', shade: '#E5DCCB', stroke: '#8C6D4E', noteIndex: 0 },
  yellow: { id: 'yellow', name: 'きいろ', fill: '#FAD860', shade: '#DFA929', stroke: '#8C6D4E', noteIndex: 2 },
  coral: { id: 'coral', name: 'もも', fill: '#F49B92', shade: '#D46D63', stroke: '#7D4A44', noteIndex: 3 },
  sky: { id: 'sky', name: 'そら', fill: '#84C7D0', shade: '#4E9AA6', stroke: '#3F6A72', noteIndex: 4 },
}

export const BALL_ORDER: BallColor[] = ['white', 'yellow', 'coral', 'sky']

/** 画面端の手のひら誤タッチ（Palm/Edge Rejection）判定 */
export function isPalmEdgeTouch(clientX: number, windowWidth: number, marginPx = 14): boolean {
  return clientX < marginPx || clientX > windowWidth - marginPx
}
