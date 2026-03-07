const Stars = ({ count = 5 }) => (
  <div className="lp-stars" aria-label={`${count} étoiles`}>
    {Array.from({ length: count }, (_, index) => (
      <span key={index} aria-hidden="true">
        ★
      </span>
    ))}
  </div>
);

export default Stars;
