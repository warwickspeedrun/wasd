
import { Replicant } from '@/common/utils';
import { ReplicantList } from '@/types/schemas/common';

export const people = Replicant<ReplicantList>("replicantList", "common");