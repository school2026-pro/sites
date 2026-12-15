import type {Room} from '../data/campus';
export interface CampusMapApi {
  select(building: string, floor?: string): void;
  highlight(id: string): void;
  setMatches(ids: string[]): void;
  reset(): void; zoomIn(): void; zoomOut(): void; refit(): void; destroy(): void;
}
export const CampusMap: {
  mount(host: HTMLElement, opts: {
    rooms: (Room & { group?: string })[]; map: unknown;
    onSelectRoom?: (id: string) => void; onSelectBuilding?: (id: string) => void; onSelectFloor?: (b: string, f: string) => void;
  }): CampusMapApi;
};
