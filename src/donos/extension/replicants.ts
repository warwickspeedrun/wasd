import { BundleReplicant } from '@/common/utils';
import { DonoSettings } from '@/types/schemas';

export const donoSettings = BundleReplicant<DonoSettings>("donoSettings", "donos");