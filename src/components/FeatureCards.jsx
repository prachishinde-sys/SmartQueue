
import "./FeatureCards.css";

const features = [
  {
    icon: "📅",
    number: "01",
    title: "Easy Appointment Booking",
    description:
      "Find a clinic, choose your doctor, and book your appointment in just a few simple steps.",
    tag: "Simple & Convenient",
  },
  {
    icon: "🩺",
    number: "02",
    title: "Live Queue Tracking",
    description:
      "Check your token status and see how many patients are ahead of you before visiting.",
    tag: "Real-Time Updates",
  },
  {
    icon: "🏥",
    number: "03",
    title: "Find Trusted Clinics",
    description:
      "Explore available clinics and doctors to find the right care for your needs.",
    tag: "Care Made Easier",
  },
];

function FeatureCards() {
  return (
    <section className="features-section">
      <div className="features-heading">
        <span className="features-eyebrow">WHY SMARTQUEUE?</span>

        <h2>Healthcare, Made Simpler.</h2>

        <p>
          Less time waiting. More time focusing on what matters — your health.
        </p>
      </div>

      <div className="features-container">
        {features.map((feature) => (
          <article className="feature-card" key={feature.number}>
            <div className="feature-card-top">
              <div className="feature-icon" aria-hidden="true">
                {feature.icon}
              </div>
              <span className="feature-number">{feature.number}</span>
            </div>

            <h3>{feature.title}</h3>

            <p>{feature.description}</p>

            <div className="feature-tag">
              <span className="feature-tag-dot" />
              {feature.tag}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default FeatureCards;
