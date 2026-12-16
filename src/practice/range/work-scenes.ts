import { computing } from './situations/computing';
import { services } from './situations/services';
import { analysis } from './situations/analysis';
import { assistants } from './situations/assistants';
import { platforms } from './situations/platforms';
import { development } from './situations/development';
// One workplace decision for each seed term outside the diagram-led courses.
// Each foil must have its own independent situation on the same path.
import type { PathId } from '../../lib/database.types';
export type Scene = {id: string; path: PathId; label: string; foil: string; situation: string; why: string};

export const workScenes: Scene[] = [...development, ...platforms, ...assistants, ...analysis, ...services, ...computing];
export const workByTerm = new Map(workScenes.map(row => [row.id,row]));
