import type { PaperId, PaperSpec } from '../types/templates'

export const PAPERS: Record<PaperId, PaperSpec> = {
  'strip-2x6': { id: 'strip-2x6', label: 'Photo strip', size: '2 × 6 in', widthIn: 2, heightIn: 6, width: 600, height: 1800 },
  'print-4x6': { id: 'print-4x6', label: 'Postcard print', size: '4 × 6 in', widthIn: 4, heightIn: 6, width: 1200, height: 1800 },
}

export const PAPER_LIST = Object.values(PAPERS)
