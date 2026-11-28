import { MixerCommPoint } from './mixer/mixer';
import { storeX32 } from './mixer/utils';

const x32u = new MixerCommPoint();
storeX32(x32u);

import("./mixer/listeners");