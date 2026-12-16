import type { Model } from './model';
import { industryModels } from './industryModels';
import { fieldModels } from './fieldModels';
import { interopModels } from './interopModels';
import { systemsModels } from './systemsModels';
import { codeModels } from './codeModels';
import { powerModels } from './powerModels';
import { qualityModels } from './qualityModels';
import { aiModels } from './aiModels';

export const models: Record<string, Model> = {
  ...industryModels, ...fieldModels, ...interopModels, ...systemsModels, ...codeModels, ...powerModels, ...qualityModels, ...aiModels,
};
