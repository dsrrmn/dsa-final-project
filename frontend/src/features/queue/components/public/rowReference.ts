import type { QueueEntry } from '../../../../data/queue';

/** Reference number shown for a queue row; older backends send only the name. */
export const rowReference = (entry: QueueEntry) => entry.referenceNo ?? entry.name ?? entry.reference;
