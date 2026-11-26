import { Link } from 'react-router-dom';

export default function EmptyState({ title, message, actionLabel, to }) {
  return (
    <div className="empty-state">
      <h2>{title}</h2>
      <p className="muted">{message}</p>
      {to && actionLabel ? (
        <Link to={to} className="btn">
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}