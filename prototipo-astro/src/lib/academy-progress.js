export const PROGRESS_KEY='tia-portal-academy-v1';
export function normalizeProgress(value,known){return [...new Set(Array.isArray(value)?value:[])].filter(x=>typeof x==='string'&&known.includes(x)).sort()}
export function readProgress(storage,known){try{return normalizeProgress(JSON.parse(storage.getItem(PROGRESS_KEY)??'[]'),known)}catch{return []}}
export function saveProgress(storage,values,known){try{storage.setItem(PROGRESS_KEY,JSON.stringify(normalizeProgress(values,known)));return true}catch{return false}}
