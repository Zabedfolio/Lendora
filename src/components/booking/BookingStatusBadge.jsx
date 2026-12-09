import Badge from '../ui/Badge';

const TONES = {
  pending: 'warning',
  confirmed: 'info',
  ongoing: 'lime',
  completed: 'success',
  rejected: 'danger',
  cancelled: 'neutral',
};

export default function BookingStatusBadge({ status }) {
  return (
    <Badge tone={TONES[status] || 'neutral'} className="capitalize">
      {status}
    </Badge>
  );
}
