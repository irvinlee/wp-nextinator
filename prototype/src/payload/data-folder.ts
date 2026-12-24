import { resolve } from 'node:path';

/** The database and the uploads. Every command runs from `prototype/`, and git ignores the folder. */
export const DATA_FOLDER = resolve('data');
