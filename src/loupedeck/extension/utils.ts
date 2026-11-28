import { getNodeCG } from '@/common/utils';
import { NodecgReplicant } from '@/types/schemas/loupedeck';

import { loupedeck } from './loupedeck';

export function getReplicant(rep: NodecgReplicant["replicant"]) {
    loupedeck.log.info("Getting replicant", rep);
    if (typeof rep == "object" && rep.bundle) { // If has bundle passed, create in namespace
        loupedeck.log.info("Bundle replicant", rep.replicant, rep.bundle);
        // return Replicant(rep.replicant, rep.bundle);
        return getNodeCG().Replicant(rep.replicant, rep.bundle);
    } else {
        const name = typeof rep == "object" ? rep.replicant : rep;  // If not, create in this namespace
        loupedeck.log.info("Replicant", name);
        return getNodeCG().Replicant(name);
    }
}
