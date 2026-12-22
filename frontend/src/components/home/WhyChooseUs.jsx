const features = [
  {
    icon: 'bi-stars',
    title: 'Quality Ingredients',
    text: 'Thoughtfully chosen seeds and bars for everyday wellness.',
  },
  {
    icon: 'bi-heart',
    title: 'Nutrition Focused',
    text: 'A focused range to support balanced everyday habits.',
  },
  {
    icon: 'bi-lightning',
    title: 'Convenient Choices',
    text: 'Simple pack sizes that fit busy mornings and active days.',
  },
  {
    icon: 'bi-brightness-high',
    title: 'Made for Everyday Life',
    text: 'Practical products you can enjoy as part of your routine.',
  },
];

function WhyChooseUs() {
  return (
    <section className="sk-why sk-section" aria-labelledby="why-heading">
      <div className="sk-container sk-promise-wrap">
        <header className="sk-section-header text-center mx-auto">
          <p className="sk-eyebrow mb-0">Our promise</p>
          <h2 id="why-heading" className="sk-section-title">
            Why Choose Intellimart?
          </h2>
          <p className="sk-section-subtitle mx-auto">
            A simple approach to everyday food choices.
          </p>
        </header>

        <div className="row g-3 g-xl-4">
          {features.map((feature) => (
            <div className="col-6 col-xl-3" key={feature.title}>
              <article className="sk-why-card">
                <span className="sk-why-icon" aria-hidden="true">
                  <i className={`bi ${feature.icon}`} />
                </span>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default WhyChooseUs;
