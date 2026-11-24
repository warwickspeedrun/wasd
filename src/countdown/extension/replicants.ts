import { Replicant } from '@/common/utils';
import { Countdown, CountdownText } from '@/types/schemas/wasd';

export const countdown = Replicant<Countdown>('countdown', "wasd");
export const countdownText = Replicant<CountdownText>('countdownText', "wasd");
