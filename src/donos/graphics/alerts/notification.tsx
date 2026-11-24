import { formatAmount } from '@/donos/dashboard/reader/utils';
import { Donation } from '@/types/schemas/tiltify';

export function Notification({ dono }: { dono: Donation }) {
    return (
        <>
            <h6>
                <b><i className="bi bi-star-fill"></i> {dono.donor_name}</b>
                {" donated "}
                <b>{formatAmount(dono.amount)}</b>
            </h6>
            <div className="msg">{dono.donor_comment}</div>
        </>
    )
}