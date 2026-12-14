export interface Room {
  id: string; name: string; building: string; floor: number; rect: [number, number, number, number];
  type: string; label?: string; moved?: boolean; closed?: boolean;
}
export interface ScheduleRow { id: string; start: string; end: string | null; name: string; text: string; room: string | null }
export const CAMPUS_GUIDE: {
  sources: { feature: string; daily: string; plan: string; construction: string; er: string };
  rooms: Room[];
  map: unknown;
  descriptions: Record<string, [string, string, string]>;
  days: [string, string, string][];
  schedule(day: string): ScheduleRow[];
  checked: string;
};
