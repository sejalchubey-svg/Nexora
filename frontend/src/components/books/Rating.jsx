export default function Rating({ value = 0, count }) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <span className="rating" title={`${value} out of 5`}>
      <span className="rating__stars" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star} className={star <= rounded ? 'star filled' : 'star'}>
            ★
          </span>
        ))}
      </span>
      <span className="rating__value">{value.toFixed(1)}</span>
      {typeof count === 'number' && (
        <span className="rating__count">({count})</span>
      )}
    </span>
  );
}