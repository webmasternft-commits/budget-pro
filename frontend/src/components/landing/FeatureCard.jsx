import TigerMascot from './TigerMascot';

const FeatureCard = ({ icon, title, description, emotion, delay = 0 }) => (
  <article className="lp-feature-card lp-reveal" style={{ transitionDelay: `${delay}ms` }}>
    <div className="lp-feature-card__icon" aria-hidden="true">
      {icon}
    </div>
    <h3>{title}</h3>
    <p>{description}</p>
    <TigerMascot emotion={emotion} size={100} animate={false} />
  </article>
);

export default FeatureCard;
