// Existing marketing experience rendered by Next.js. Interactions: public/landing.js.
export default function MarketingPage() {
  return (
    <>
      <a className={"skip-link"} href={"#main-content"}>
        {"Skip to content"}
      </a>
      <header className={"header"}>
        <div className={"wrap"}>
          <a className={"logo"} href={"#"} aria-label={"GradRight home"}>
            <img
              className={"logo-dark"}
              src={"/assets/gradright.svg"}
              alt={"GradRight"}
              width={"142"}
              height={"32"}
            />
            <img
              className={"logo-light"}
              src={"/assets/gradright-white.svg"}
              alt={""}
              aria-hidden={"true"}
              width={"142"}
              height={"32"}
            />
          </a>
          <nav aria-label={"Main navigation"}>
            <a href={"#calculator"}>{"Calculate your savings"}</a>
            <a href={"#stories"}>{"Student stories"}</a>
          </nav>
          <a className={"button header-contact"} href={"/auth"}>
            {"Log in"}
          </a>
        </div>
      </header>
      <main id={"main-content"}>
        <section className={"hero"}>
          <div className={"wrap hero-service-layout"}>
            <div className={"hero-copy"}>
              <h1>
                <span className={"hero-title-line"}>{"Refinance your"}</span>
                <span className={"hero-title-line"}>{"education loan"}</span>
                <span className={"hero-title-line"}>{"& start saving."}</span>
              </h1>
              <ul className={"hero-service-benefits"}>
                <li>{"Lower Rates by 6%"}</li>
                <li>{"Close Loan 2 Years Early"}</li>
                <li>{"Release Cosigner / Collateral Within 4 Weeks"}</li>
              </ul>
              <div className={"actions"}>
                <button className={"button primary"} data-contact>
                  {"Book a call"}
                </button>
                <a className={"button"} href={"#calculator"}>
                  {"Explore offers"}
                </a>
              </div>
              <div className={"hero-trust-rating"}>
                <img
                  src={"/assets/google-g.svg"}
                  alt={"Google"}
                  width={"40"}
                  height={"40"}
                />
                <div>
                  <strong>{"Google Rating"}</strong>
                  <div className={"trust-rating-value"}>
                    {"4.8 "}
                    <span
                      className={"trust-stars"}
                      aria-label={"4.8 out of 5 stars"}
                    >
                      {"\u2605\u2605\u2605\u2605"}
                      <span className={"trust-partial-star"}>{"\u2605"}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div
              className={"grm hero-map"}
              id={"grHeroMap"}
              role={"img"}
              aria-label={
                "Animated map showing education loan refinancing routes from multiple countries to universities worldwide"
              }
            ></div>
            <div
              className={"hero-insights"}
              hidden
              aria-hidden={"true"}
              role={"region"}
              aria-label={"Student savings stories. Scroll or drag to explore."}
            >
              <div className={"insight-stage"}>
                <article className={"hero-insight"}>
                  <div className={"hero-insight-copy"}>
                    <div className={"insight-profile"}>
                      <img
                        className={"hero-insight-photo"}
                        src={"/assets/hero-insight-outcome-portrait.png"}
                        alt={""}
                      />
                      <div className={"insight-identity"}>
                        <div className={"insight-person"}>
                          <strong>{"Shubh"}</strong>
                        </div>
                        <p className={"insight-university"}>
                          {"Harvard University "}
                          <span
                            className={"insight-course-separator"}
                            aria-hidden={"true"}
                          >
                            {"\u2022"}
                          </span>
                          <span className={"insight-degree"}>{"BSc"}</span>
                        </p>
                      </div>
                    </div>
                    <div className={"insight-outcome"}>
                      <div>
                        <span className={"insight-label"}>
                          {"Savings up to"}
                        </span>
                        <strong className={"insight-amount"}>
                          {"$50,000"}
                        </strong>
                      </div>
                      <div className={"insight-equivalent"}>
                        <span className={"insight-label"}>
                          {"Enough toward"}
                        </span>
                        <strong>{"A new Tesla"}</strong>
                      </div>
                    </div>
                  </div>
                </article>
                <article className={"hero-insight"}>
                  <div className={"hero-insight-copy"}>
                    <div className={"insight-profile"}>
                      <img
                        className={"hero-insight-photo"}
                        src={"/assets/hero-insight-outcome-portrait.png"}
                        alt={""}
                      />
                      <div className={"insight-identity"}>
                        <div className={"insight-person"}>
                          <strong>{"Ananya"}</strong>
                        </div>
                        <p className={"insight-university"}>
                          {"University of Toronto "}
                          <span
                            className={"insight-course-separator"}
                            aria-hidden={"true"}
                          >
                            {"\u2022"}
                          </span>
                          <span className={"insight-degree"}>{"MSc"}</span>
                        </p>
                      </div>
                    </div>
                    <div className={"insight-outcome"}>
                      <div>
                        <span className={"insight-label"}>
                          {"Savings up to"}
                        </span>
                        <strong className={"insight-amount"}>
                          {"$15,000"}
                        </strong>
                      </div>
                      <div className={"insight-equivalent"}>
                        <span className={"insight-label"}>
                          {"Enough toward"}
                        </span>
                        <strong>{"A world trip with family"}</strong>
                      </div>
                    </div>
                  </div>
                </article>
                <article className={"hero-insight"}>
                  <div className={"hero-insight-copy"}>
                    <div className={"insight-profile"}>
                      <img
                        className={"hero-insight-photo"}
                        src={"/assets/hero-insight-outcome-portrait.png"}
                        alt={""}
                      />
                      <div className={"insight-identity"}>
                        <div className={"insight-person"}>
                          <strong>{"Arjun"}</strong>
                        </div>
                        <p className={"insight-university"}>
                          {"University of London "}
                          <span
                            className={"insight-course-separator"}
                            aria-hidden={"true"}
                          >
                            {"\u2022"}
                          </span>
                          <span className={"insight-degree"}>{"MSc"}</span>
                        </p>
                      </div>
                    </div>
                    <div className={"insight-outcome"}>
                      <div>
                        <span className={"insight-label"}>
                          {"Savings up to"}
                        </span>
                        <strong className={"insight-amount"}>
                          {"$30,000"}
                        </strong>
                      </div>
                      <div className={"insight-equivalent"}>
                        <span className={"insight-label"}>
                          {"Enough toward"}
                        </span>
                        <strong>{"A head start on a home deposit"}</strong>
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>
        <section
          className={"hero-trust"}
          aria-label={"GradRight trust highlights"}
        >
          <div className={"wrap"}>
            <div className={"hero-trust-stat"}>
              <strong>{"10+"}</strong>
              <span>{"Countries"}</span>
            </div>
            <div className={"hero-trust-stat"}>
              <strong>{"\u20b936,000 cr+"}</strong>
              <span>{"Loans processed"}</span>
            </div>
            <div className={"hero-trust-stat"}>
              <strong>{"2,000+"}</strong>
              <span>{"Loans refinanced"}</span>
            </div>
          </div>
        </section>
        <section className={"community"} aria-labelledby={"community-heading"}>
          <div className={"wrap"}>
            <div className={"community-heading section-heading"}>
              <div>
                <h2 id={"community-heading"}>
                  {"Studying or working."}
                  <br />
                  {"Explore a better way to repay."}
                </h2>
              </div>
            </div>
            <div className={"community-row community-universities"}>
              <h3>{"Universities"}</h3>
              <div
                className={"logo-marquee"}
                role={"region"}
                aria-label={"Universities"}
              >
                <div className={"logo-marquee-track"}>
                  <div className={"logo-marquee-group"}>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"Harvard University"}
                    >
                      <img
                        src={"/assets/logos/harvard.svg"}
                        alt={"Harvard University"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                    </div>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"Stanford University"}
                    >
                      <img
                        src={"/assets/logos/stanford.svg"}
                        alt={"Stanford University"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                    </div>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"Massachusetts Institute of Technology"}
                    >
                      <img
                        src={"/assets/logos/mit.svg"}
                        alt={"Massachusetts Institute of Technology"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                    </div>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"Harvard University"}
                    >
                      <img
                        src={"/assets/logos/harvard.svg"}
                        alt={"Harvard University"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                    </div>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"Stanford University"}
                    >
                      <img
                        src={"/assets/logos/stanford.svg"}
                        alt={"Stanford University"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                    </div>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"Massachusetts Institute of Technology"}
                    >
                      <img
                        src={"/assets/logos/mit.svg"}
                        alt={"Massachusetts Institute of Technology"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                    </div>
                  </div>
                  <div className={"logo-marquee-group"}>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"Harvard University"}
                    >
                      <img
                        src={"/assets/logos/harvard.svg"}
                        alt={"Harvard University"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                    </div>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"Stanford University"}
                    >
                      <img
                        src={"/assets/logos/stanford.svg"}
                        alt={"Stanford University"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                    </div>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"Massachusetts Institute of Technology"}
                    >
                      <img
                        src={"/assets/logos/mit.svg"}
                        alt={"Massachusetts Institute of Technology"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                    </div>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"Harvard University"}
                    >
                      <img
                        src={"/assets/logos/harvard.svg"}
                        alt={"Harvard University"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                    </div>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"Stanford University"}
                    >
                      <img
                        src={"/assets/logos/stanford.svg"}
                        alt={"Stanford University"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                    </div>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"Massachusetts Institute of Technology"}
                    >
                      <img
                        src={"/assets/logos/mit.svg"}
                        alt={"Massachusetts Institute of Technology"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className={"community-row community-employers"}>
              <h3>{"Workplaces"}</h3>
              <div
                className={"logo-marquee"}
                role={"region"}
                aria-label={"Workplaces"}
              >
                <div className={"logo-marquee-track"}>
                  <div className={"logo-marquee-group"}>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"Google"}
                    >
                      <img
                        src={"/assets/logos/google.svg"}
                        alt={"Google"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                      <span className={"company-wordmark"} aria-hidden={"true"}>
                        {"Google"}
                      </span>
                    </div>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"Apple"}
                    >
                      <img
                        src={"/assets/logos/apple.svg"}
                        alt={"Apple"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                      <span className={"company-wordmark"} aria-hidden={"true"}>
                        {"Apple"}
                      </span>
                    </div>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"Meta"}
                    >
                      <img
                        src={"/assets/logos/meta.svg"}
                        alt={"Meta"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                      <span className={"company-wordmark"} aria-hidden={"true"}>
                        {"Meta"}
                      </span>
                    </div>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"NVIDIA"}
                    >
                      <img
                        src={"/assets/logos/nvidia.svg"}
                        alt={"NVIDIA"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                      <span className={"company-wordmark"} aria-hidden={"true"}>
                        {"NVIDIA"}
                      </span>
                    </div>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"GitHub"}
                    >
                      <img
                        src={"/assets/logos/github.svg"}
                        alt={"GitHub"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                      <span className={"company-wordmark"} aria-hidden={"true"}>
                        {"GitHub"}
                      </span>
                    </div>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"Spotify"}
                    >
                      <img
                        src={"/assets/logos/spotify.svg"}
                        alt={"Spotify"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                      <span className={"company-wordmark"} aria-hidden={"true"}>
                        {"Spotify"}
                      </span>
                    </div>
                  </div>
                  <div className={"logo-marquee-group"}>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"Google"}
                    >
                      <img
                        src={"/assets/logos/google.svg"}
                        alt={"Google"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                      <span className={"company-wordmark"} aria-hidden={"true"}>
                        {"Google"}
                      </span>
                    </div>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"Apple"}
                    >
                      <img
                        src={"/assets/logos/apple.svg"}
                        alt={"Apple"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                      <span className={"company-wordmark"} aria-hidden={"true"}>
                        {"Apple"}
                      </span>
                    </div>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"Meta"}
                    >
                      <img
                        src={"/assets/logos/meta.svg"}
                        alt={"Meta"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                      <span className={"company-wordmark"} aria-hidden={"true"}>
                        {"Meta"}
                      </span>
                    </div>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"NVIDIA"}
                    >
                      <img
                        src={"/assets/logos/nvidia.svg"}
                        alt={"NVIDIA"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                      <span className={"company-wordmark"} aria-hidden={"true"}>
                        {"NVIDIA"}
                      </span>
                    </div>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"GitHub"}
                    >
                      <img
                        src={"/assets/logos/github.svg"}
                        alt={"GitHub"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                      <span className={"company-wordmark"} aria-hidden={"true"}>
                        {"GitHub"}
                      </span>
                    </div>
                    <div
                      className={"community-logo"}
                      tabIndex={"0"}
                      aria-label={"Spotify"}
                    >
                      <img
                        src={"/assets/logos/spotify.svg"}
                        alt={"Spotify"}
                        loading={"lazy"}
                        width={"140"}
                        height={"36"}
                      />
                      <span className={"company-wordmark"} aria-hidden={"true"}>
                        {"Spotify"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className={"community-row community-countries"}>
              <h3>{"Countries"}</h3>
              <div
                className={"logo-marquee"}
                role={"region"}
                aria-label={"Countries"}
              >
                <div className={"logo-marquee-track"}>
                  <div className={"logo-marquee-group"}>
                    <div
                      className={"community-logo country-logo"}
                      tabIndex={"0"}
                      aria-label={"United States"}
                    >
                      <span className={"country-flag"} aria-hidden={"true"}>
                        {"\ud83c\uddfa\ud83c\uddf8"}
                      </span>
                      <span className={"country-name"}>{"United States"}</span>
                    </div>
                    <div
                      className={"community-logo country-logo"}
                      tabIndex={"0"}
                      aria-label={"United Kingdom"}
                    >
                      <span className={"country-flag"} aria-hidden={"true"}>
                        {"\ud83c\uddec\ud83c\udde7"}
                      </span>
                      <span className={"country-name"}>{"United Kingdom"}</span>
                    </div>
                    <div
                      className={"community-logo country-logo"}
                      tabIndex={"0"}
                      aria-label={"Canada"}
                    >
                      <span className={"country-flag"} aria-hidden={"true"}>
                        {"\ud83c\udde8\ud83c\udde6"}
                      </span>
                      <span className={"country-name"}>{"Canada"}</span>
                    </div>
                    <div
                      className={"community-logo country-logo"}
                      tabIndex={"0"}
                      aria-label={"Australia"}
                    >
                      <span className={"country-flag"} aria-hidden={"true"}>
                        {"\ud83c\udde6\ud83c\uddfa"}
                      </span>
                      <span className={"country-name"}>{"Australia"}</span>
                    </div>
                    <div
                      className={"community-logo country-logo"}
                      tabIndex={"0"}
                      aria-label={"Germany"}
                    >
                      <span className={"country-flag"} aria-hidden={"true"}>
                        {"\ud83c\udde9\ud83c\uddea"}
                      </span>
                      <span className={"country-name"}>{"Germany"}</span>
                    </div>
                    <div
                      className={"community-logo country-logo"}
                      tabIndex={"0"}
                      aria-label={"Ireland"}
                    >
                      <span className={"country-flag"} aria-hidden={"true"}>
                        {"\ud83c\uddee\ud83c\uddea"}
                      </span>
                      <span className={"country-name"}>{"Ireland"}</span>
                    </div>
                    <div
                      className={"community-logo country-logo"}
                      tabIndex={"0"}
                      aria-label={"France"}
                    >
                      <span className={"country-flag"} aria-hidden={"true"}>
                        {"\ud83c\uddeb\ud83c\uddf7"}
                      </span>
                      <span className={"country-name"}>{"France"}</span>
                    </div>
                    <div
                      className={"community-logo country-logo"}
                      tabIndex={"0"}
                      aria-label={"Netherlands"}
                    >
                      <span className={"country-flag"} aria-hidden={"true"}>
                        {"\ud83c\uddf3\ud83c\uddf1"}
                      </span>
                      <span className={"country-name"}>{"Netherlands"}</span>
                    </div>
                    <div
                      className={"community-logo country-logo"}
                      tabIndex={"0"}
                      aria-label={"Singapore"}
                    >
                      <span className={"country-flag"} aria-hidden={"true"}>
                        {"\ud83c\uddf8\ud83c\uddec"}
                      </span>
                      <span className={"country-name"}>{"Singapore"}</span>
                    </div>
                    <div
                      className={"community-logo country-logo"}
                      tabIndex={"0"}
                      aria-label={"New Zealand"}
                    >
                      <span className={"country-flag"} aria-hidden={"true"}>
                        {"\ud83c\uddf3\ud83c\uddff"}
                      </span>
                      <span className={"country-name"}>{"New Zealand"}</span>
                    </div>
                  </div>
                  <div className={"logo-marquee-group"}>
                    <div
                      className={"community-logo country-logo"}
                      tabIndex={"0"}
                      aria-label={"United States"}
                    >
                      <span className={"country-flag"} aria-hidden={"true"}>
                        {"\ud83c\uddfa\ud83c\uddf8"}
                      </span>
                      <span className={"country-name"}>{"United States"}</span>
                    </div>
                    <div
                      className={"community-logo country-logo"}
                      tabIndex={"0"}
                      aria-label={"United Kingdom"}
                    >
                      <span className={"country-flag"} aria-hidden={"true"}>
                        {"\ud83c\uddec\ud83c\udde7"}
                      </span>
                      <span className={"country-name"}>{"United Kingdom"}</span>
                    </div>
                    <div
                      className={"community-logo country-logo"}
                      tabIndex={"0"}
                      aria-label={"Canada"}
                    >
                      <span className={"country-flag"} aria-hidden={"true"}>
                        {"\ud83c\udde8\ud83c\udde6"}
                      </span>
                      <span className={"country-name"}>{"Canada"}</span>
                    </div>
                    <div
                      className={"community-logo country-logo"}
                      tabIndex={"0"}
                      aria-label={"Australia"}
                    >
                      <span className={"country-flag"} aria-hidden={"true"}>
                        {"\ud83c\udde6\ud83c\uddfa"}
                      </span>
                      <span className={"country-name"}>{"Australia"}</span>
                    </div>
                    <div
                      className={"community-logo country-logo"}
                      tabIndex={"0"}
                      aria-label={"Germany"}
                    >
                      <span className={"country-flag"} aria-hidden={"true"}>
                        {"\ud83c\udde9\ud83c\uddea"}
                      </span>
                      <span className={"country-name"}>{"Germany"}</span>
                    </div>
                    <div
                      className={"community-logo country-logo"}
                      tabIndex={"0"}
                      aria-label={"Ireland"}
                    >
                      <span className={"country-flag"} aria-hidden={"true"}>
                        {"\ud83c\uddee\ud83c\uddea"}
                      </span>
                      <span className={"country-name"}>{"Ireland"}</span>
                    </div>
                    <div
                      className={"community-logo country-logo"}
                      tabIndex={"0"}
                      aria-label={"France"}
                    >
                      <span className={"country-flag"} aria-hidden={"true"}>
                        {"\ud83c\uddeb\ud83c\uddf7"}
                      </span>
                      <span className={"country-name"}>{"France"}</span>
                    </div>
                    <div
                      className={"community-logo country-logo"}
                      tabIndex={"0"}
                      aria-label={"Netherlands"}
                    >
                      <span className={"country-flag"} aria-hidden={"true"}>
                        {"\ud83c\uddf3\ud83c\uddf1"}
                      </span>
                      <span className={"country-name"}>{"Netherlands"}</span>
                    </div>
                    <div
                      className={"community-logo country-logo"}
                      tabIndex={"0"}
                      aria-label={"Singapore"}
                    >
                      <span className={"country-flag"} aria-hidden={"true"}>
                        {"\ud83c\uddf8\ud83c\uddec"}
                      </span>
                      <span className={"country-name"}>{"Singapore"}</span>
                    </div>
                    <div
                      className={"community-logo country-logo"}
                      tabIndex={"0"}
                      aria-label={"New Zealand"}
                    >
                      <span className={"country-flag"} aria-hidden={"true"}>
                        {"\ud83c\uddf3\ud83c\uddff"}
                      </span>
                      <span className={"country-name"}>{"New Zealand"}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className={"section calculator"} id={"calculator"}>
          <div className={"wrap"}>
            <div className={"calc-heading section-heading"}>
              <h2>{"See what you could save."}</h2>
            </div>
            <form id={"loan-form"} className={"calc-grid"}>
              <div className={"calc-panel"}>
                <div className={"calc-panel-header"}>
                  <h3>{"Your current loan"}</h3>
                  <div
                    className={"calc-currencies"}
                    role={"group"}
                    aria-label={"Current loan currency"}
                  >
                    <button
                      type={"button"}
                      data-currency={"INR"}
                      aria-pressed={"true"}
                    >
                      {"INR"}
                    </button>
                    <button
                      type={"button"}
                      data-currency={"USD"}
                      aria-pressed={"false"}
                    >
                      {"USD"}
                    </button>
                  </div>
                </div>
                <div className={"calc-fields"}>
                  <div className={"field calc-amount-field"}>
                    <label htmlFor={"amount"}>{"Outstanding amount"}</label>
                    <input
                      id={"amount"}
                      type={"number"}
                      min={"1"}
                      max={"1000000000"}
                      defaultValue={"4622500"}
                      step={"any"}
                      required
                    />
                  </div>
                  <div className={"field"}>
                    <label htmlFor={"rate"}>
                      {"Current interest rate (%)"}
                    </label>
                    <input
                      id={"rate"}
                      type={"number"}
                      min={"0"}
                      max={"50"}
                      defaultValue={"10"}
                      step={"any"}
                      required
                    />
                  </div>
                  <div className={"field"}>
                    <label htmlFor={"months"}>
                      {"Remaining tenure (months)"}
                    </label>
                    <input
                      id={"months"}
                      type={"number"}
                      min={"1"}
                      max={"600"}
                      defaultValue={"96"}
                      required
                    />
                  </div>
                  <div className={"field calc-current-emi"}>
                    <label htmlFor={"current-emi"}>{"Your current EMI"}</label>
                    <input id={"current-emi"} readOnly />
                  </div>
                </div>
                <h3>{"Choose refinance path"}</h3>
                <div
                  className={"calc-paths"}
                  role={"group"}
                  aria-label={"Refinance path"}
                >
                  <button
                    type={"button"}
                    data-path={"USD"}
                    aria-pressed={"false"}
                    disabled
                  >
                    {"Stay in USD"}
                  </button>
                  <button
                    type={"button"}
                    data-path={"CONVERT"}
                    aria-pressed={"false"}
                  >
                    {"Convert to USD"}
                  </button>
                  <button
                    type={"button"}
                    data-path={"INR"}
                    aria-pressed={"true"}
                  >
                    {"Stay in INR"}
                  </button>
                </div>
                <div className={"calc-fields calc-sliders"}>
                  <div className={"field"}>
                    <label htmlFor={"years"}>
                      {"New tenure "}
                      <output id={"years-label"}>{"7 yrs"}</output>
                    </label>
                    <input
                      id={"years"}
                      type={"range"}
                      min={"1"}
                      max={"15"}
                      defaultValue={"7"}
                    />
                    <div className={"range-labels"}>
                      <span>{"1 yr"}</span>
                      <span>{"15 yrs"}</span>
                    </div>
                  </div>
                  <div className={"field"}>
                    <label htmlFor={"new-rate"}>
                      {"New rate "}
                      <output id={"rate-label"}>{"5.00%"}</output>
                    </label>
                    <input
                      id={"new-rate"}
                      type={"range"}
                      min={"0"}
                      max={"20"}
                      step={"0.01"}
                      defaultValue={"5"}
                    />
                    <div className={"range-labels"}>
                      <span>{"0%"}</span>
                      <span>{"20%"}</span>
                    </div>
                  </div>
                </div>
                <div className={"field"} id={"fx-field"} hidden>
                  <label htmlFor={"fx"}>
                    {"Exchange rate \u00b7 INR per USD"}
                  </label>
                  <input
                    id={"fx"}
                    type={"number"}
                    min={"0.01"}
                    step={"any"}
                    defaultValue={"92.45"}
                  />
                </div>
              </div>
              <div className={"calc-results"}>
                <div className={"calc-saving"}>
                  <div className={"calc-saving-header"}>
                    <p>{"You could save"}</p>
                    <div
                      className={"calc-currencies"}
                      role={"group"}
                      aria-label={"Savings currency"}
                    >
                      <button
                        type={"button"}
                        data-display-currency={"INR"}
                        aria-pressed={"true"}
                      >
                        {"INR"}
                      </button>
                      <button
                        type={"button"}
                        data-display-currency={"USD"}
                        aria-pressed={"false"}
                      >
                        {"USD"}
                      </button>
                    </div>
                  </div>
                  <strong id={"total-saving"}>{"\u2014"}</strong>
                  <p id={"new-summary"}></p>
                  <div
                    className={"calc-highlights"}
                    id={"calc-highlights"}
                    aria-label={"Comparison highlights"}
                  >
                    <span id={"monthly-highlight"}></span>
                    <span id={"tenure-highlight"}></span>
                    <span id={"interest-highlight"}></span>
                  </div>
                  <p id={"savings-fx-note"} className={"note"} hidden></p>
                </div>
                <div className={"calc-panel"}>
                  <div className={"calc-row"}>
                    <span>{"Monthly EMI"}</span>
                    <div className={"calc-comparison"}>
                      <del id={"old-emi"}></del>
                      <strong id={"next-emi"}>{"\u2014"}</strong>
                    </div>
                  </div>
                  <div className={"calc-row"}>
                    <span>{"Total interest payable"}</span>
                    <div className={"calc-comparison"}>
                      <del id={"old-interest"}></del>
                      <strong id={"next-interest"}>{"\u2014"}</strong>
                    </div>
                  </div>
                  <div className={"calc-row"}>
                    <span>{"Total amount payable"}</span>
                    <div className={"calc-comparison"}>
                      <del id={"old-total"}></del>
                      <strong id={"next-total"}>{"\u2014"}</strong>
                    </div>
                  </div>
                  <div className={"calc-row calc-change"}>
                    <span id={"emi-change-label"}>{"Monthly EMI savings"}</span>
                    <strong id={"emi-change"}>{"\u2014"}</strong>
                  </div>
                  <button
                    type={"button"}
                    className={"button primary calc-cta"}
                    data-contact
                  >
                    {"Explore offers"}
                  </button>
                  <p
                    id={"calc-status"}
                    className={"note"}
                    aria-live={"polite"}
                  ></p>
                </div>
              </div>
            </form>
          </div>
        </section>
        <section className={"section process"} id={"process"}>
          <div className={"wrap"}>
            <div className={"process-intro section-heading"}>
              <h2>{"How refinancing works."}</h2>
            </div>
            <div className={"process-layout"}>
              <ol className={"steps"}>
                <li>
                  <div>
                    <h3>{"Intro call \u00b7 20 mins"}</h3>
                    <p>{"Loan advisor assigned. No commitment required."}</p>
                  </div>
                </li>
                <li>
                  <div>
                    <h3>{"Share your docs"}</h3>
                    <p>
                      {
                        "Secure upload portal. We chase the paperwork with bank-level encryption."
                      }
                    </p>
                  </div>
                </li>
                <li>
                  <div>
                    <h3>{"Get multiple offers"}</h3>
                    <p>
                      {
                        "Multiple lenders. Compare side by side. No pressure to decide."
                      }
                    </p>
                  </div>
                </li>
                <li>
                  <div>
                    <h3>{"Refinancing complete"}</h3>
                    <p>
                      {
                        "Lender handles transfer. Lower payments start. We stay in touch."
                      }
                    </p>
                  </div>
                </li>
              </ol>
              <aside className={"help"}>
                <h3>{"Need help?"}</h3>
                <p>
                  {
                    "Tell us your rate and balance. We\u2019ll tell you honestly if refinancing makes sense."
                  }
                </p>
                <div className={"help-actions"}>
                  <button className={"button primary"} data-contact>
                    {"Book a call"}
                  </button>
                  <button className={"button contact-whatsapp"} data-contact>
                    <img
                      src={"/assets/whatsapp-button.png"}
                      alt={""}
                      aria-hidden={"true"}
                    />
                    {"Chat on WhatsApp"}
                  </button>
                </div>
              </aside>
            </div>
          </div>
        </section>
        <section className={"section stories"} id={"stories"}>
          <div className={"wrap"}>
            <section
              className={"paired-carousel testimonials-carousel"}
              aria-labelledby={"testimonials-heading"}
            >
              <div className={"stories-section-heading section-heading"}>
                <h2 id={"testimonials-heading"}>
                  {"Here\u2019s what our users have to say"}
                </h2>
              </div>
              <div
                className={"student-reviews-grid reference-review-track"}
                tabIndex={"0"}
                role={"region"}
                aria-label={"Video testimonials, scroll horizontally"}
              >
                <article className={"student-review"}>
                  <div
                    className={"testimonial-video-placeholder"}
                    role={"img"}
                    aria-label={"Testimonial video not connected"}
                  >
                    <svg
                      viewBox={"0 0 24 24"}
                      fill={"none"}
                      aria-hidden={"true"}
                    >
                      <rect
                        x={"3"}
                        y={"5"}
                        width={"13"}
                        height={"14"}
                        rx={"3"}
                      ></rect>
                      <path d={"m16 10 5-3v10l-5-3"}></path>
                    </svg>
                    <span>{"Video coming soon"}</span>
                  </div>
                  <div className={"person"}>
                    <span className={"avatar"} aria-hidden={"true"}>
                      {"MG"}
                    </span>
                    <strong>{"Mayank Gupta"}</strong>
                  </div>
                </article>
                <article className={"student-review"}>
                  <div
                    className={"testimonial-video-placeholder"}
                    role={"img"}
                    aria-label={"Testimonial video not connected"}
                  >
                    <svg
                      viewBox={"0 0 24 24"}
                      fill={"none"}
                      aria-hidden={"true"}
                    >
                      <rect
                        x={"3"}
                        y={"5"}
                        width={"13"}
                        height={"14"}
                        rx={"3"}
                      ></rect>
                      <path d={"m16 10 5-3v10l-5-3"}></path>
                    </svg>
                    <span>{"Video coming soon"}</span>
                  </div>
                  <div className={"person"}>
                    <span className={"avatar"} aria-hidden={"true"}>
                      {"SD"}
                    </span>
                    <strong>{"sarah dawu"}</strong>
                  </div>
                </article>
                <article className={"student-review"}>
                  <div
                    className={"testimonial-video-placeholder"}
                    role={"img"}
                    aria-label={"Testimonial video not connected"}
                  >
                    <svg
                      viewBox={"0 0 24 24"}
                      fill={"none"}
                      aria-hidden={"true"}
                    >
                      <rect
                        x={"3"}
                        y={"5"}
                        width={"13"}
                        height={"14"}
                        rx={"3"}
                      ></rect>
                      <path d={"m16 10 5-3v10l-5-3"}></path>
                    </svg>
                    <span>{"Video coming soon"}</span>
                  </div>
                  <div className={"person"}>
                    <span className={"avatar"} aria-hidden={"true"}>
                      {"TG"}
                    </span>
                    <strong>{"Tejaswi Gadde"}</strong>
                  </div>
                </article>
                <article className={"student-review"}>
                  <div
                    className={"testimonial-video-placeholder"}
                    role={"img"}
                    aria-label={"Testimonial video not connected"}
                  >
                    <svg
                      viewBox={"0 0 24 24"}
                      fill={"none"}
                      aria-hidden={"true"}
                    >
                      <rect
                        x={"3"}
                        y={"5"}
                        width={"13"}
                        height={"14"}
                        rx={"3"}
                      ></rect>
                      <path d={"m16 10 5-3v10l-5-3"}></path>
                    </svg>
                    <span>{"Video coming soon"}</span>
                  </div>
                  <div className={"person"}>
                    <span className={"avatar"} aria-hidden={"true"}>
                      {"MM"}
                    </span>
                    <strong>{"Manovikas Mangalarapu"}</strong>
                  </div>
                </article>
                <article className={"student-review"}>
                  <div
                    className={"testimonial-video-placeholder"}
                    role={"img"}
                    aria-label={"Testimonial video not connected"}
                  >
                    <svg
                      viewBox={"0 0 24 24"}
                      fill={"none"}
                      aria-hidden={"true"}
                    >
                      <rect
                        x={"3"}
                        y={"5"}
                        width={"13"}
                        height={"14"}
                        rx={"3"}
                      ></rect>
                      <path d={"m16 10 5-3v10l-5-3"}></path>
                    </svg>
                    <span>{"Video coming soon"}</span>
                  </div>
                  <div className={"person"}>
                    <span className={"avatar"} aria-hidden={"true"}>
                      {"MN"}
                    </span>
                    <strong>{"Male Nithin"}</strong>
                  </div>
                </article>
                <article className={"student-review"}>
                  <div
                    className={"testimonial-video-placeholder"}
                    role={"img"}
                    aria-label={"Testimonial video not connected"}
                  >
                    <svg
                      viewBox={"0 0 24 24"}
                      fill={"none"}
                      aria-hidden={"true"}
                    >
                      <rect
                        x={"3"}
                        y={"5"}
                        width={"13"}
                        height={"14"}
                        rx={"3"}
                      ></rect>
                      <path d={"m16 10 5-3v10l-5-3"}></path>
                    </svg>
                    <span>{"Video coming soon"}</span>
                  </div>
                  <div className={"person"}>
                    <span className={"avatar"} aria-hidden={"true"}>
                      {"GB"}
                    </span>
                    <strong>{"Garima Badhan"}</strong>
                  </div>
                </article>
                <article className={"student-review"}>
                  <div
                    className={"testimonial-video-placeholder"}
                    role={"img"}
                    aria-label={"Testimonial video not connected"}
                  >
                    <svg
                      viewBox={"0 0 24 24"}
                      fill={"none"}
                      aria-hidden={"true"}
                    >
                      <rect
                        x={"3"}
                        y={"5"}
                        width={"13"}
                        height={"14"}
                        rx={"3"}
                      ></rect>
                      <path d={"m16 10 5-3v10l-5-3"}></path>
                    </svg>
                    <span>{"Video coming soon"}</span>
                  </div>
                  <div className={"person"}>
                    <span className={"avatar"} aria-hidden={"true"}>
                      {"AN"}
                    </span>
                    <strong>{"Anjali Naguboina"}</strong>
                  </div>
                </article>
                <article className={"student-review"}>
                  <div
                    className={"testimonial-video-placeholder"}
                    role={"img"}
                    aria-label={"Testimonial video not connected"}
                  >
                    <svg
                      viewBox={"0 0 24 24"}
                      fill={"none"}
                      aria-hidden={"true"}
                    >
                      <rect
                        x={"3"}
                        y={"5"}
                        width={"13"}
                        height={"14"}
                        rx={"3"}
                      ></rect>
                      <path d={"m16 10 5-3v10l-5-3"}></path>
                    </svg>
                    <span>{"Video coming soon"}</span>
                  </div>
                  <div className={"person"}>
                    <span className={"avatar"} aria-hidden={"true"}>
                      {"AG"}
                    </span>
                    <strong>{"Adithya Gattu"}</strong>
                  </div>
                </article>
                <article className={"student-review"}>
                  <div
                    className={"testimonial-video-placeholder"}
                    role={"img"}
                    aria-label={"Testimonial video not connected"}
                  >
                    <svg
                      viewBox={"0 0 24 24"}
                      fill={"none"}
                      aria-hidden={"true"}
                    >
                      <rect
                        x={"3"}
                        y={"5"}
                        width={"13"}
                        height={"14"}
                        rx={"3"}
                      ></rect>
                      <path d={"m16 10 5-3v10l-5-3"}></path>
                    </svg>
                    <span>{"Video coming soon"}</span>
                  </div>
                  <div className={"person"}>
                    <span className={"avatar"} aria-hidden={"true"}>
                      {"GS"}
                    </span>
                    <strong>{"Gunda Sasank"}</strong>
                  </div>
                </article>
                <article className={"student-review"}>
                  <div
                    className={"testimonial-video-placeholder"}
                    role={"img"}
                    aria-label={"Testimonial video not connected"}
                  >
                    <svg
                      viewBox={"0 0 24 24"}
                      fill={"none"}
                      aria-hidden={"true"}
                    >
                      <rect
                        x={"3"}
                        y={"5"}
                        width={"13"}
                        height={"14"}
                        rx={"3"}
                      ></rect>
                      <path d={"m16 10 5-3v10l-5-3"}></path>
                    </svg>
                    <span>{"Video coming soon"}</span>
                  </div>
                  <div className={"person"}>
                    <span className={"avatar"} aria-hidden={"true"}>
                      {"HM"}
                    </span>
                    <strong>{"Hemasri Muddam"}</strong>
                  </div>
                </article>
              </div>
            </section>
            <section
              className={"paired-carousel case-carousel"}
              aria-labelledby={"case-studies-heading"}
            >
              <div className={"stories-section-heading section-heading"}>
                <h3 id={"case-studies-heading"}>{"Every loan has a story."}</h3>
              </div>
              <div
                className={"borrower-stories-grid"}
                tabIndex={"0"}
                role={"region"}
                aria-label={"Case studies, scroll horizontally"}
              >
                <article className={"borrower-story"}>
                  <img
                    className={"case-image"}
                    src={"/assets/case-study-campus.jpg"}
                    alt={"University campus"}
                    width={"1000"}
                    height={"655"}
                    loading={"lazy"}
                  />
                  <div className={"case-content"}>
                    <h4>{"Akshat: funding the finish"}</h4>
                    <a className={"case-button"} href={"#contact"} data-contact>
                      {"Read story"}
                    </a>
                  </div>
                </article>
                <article className={"borrower-story"}>
                  <img
                    className={"case-image"}
                    src={"/assets/case-study-campus.jpg"}
                    alt={"University campus"}
                    width={"1000"}
                    height={"655"}
                    loading={"lazy"}
                  />
                  <div className={"case-content"}>
                    <h4>{"Rajeev: a fresh start"}</h4>
                    <a className={"case-button"} href={"#contact"} data-contact>
                      {"Read story"}
                    </a>
                  </div>
                </article>
                <article className={"borrower-story"}>
                  <img
                    className={"case-image"}
                    src={"/assets/case-study-campus.jpg"}
                    alt={"University campus"}
                    width={"1000"}
                    height={"655"}
                    loading={"lazy"}
                  />
                  <div className={"case-content"}>
                    <h4>{"Rohan: refinancing from London"}</h4>
                    <a className={"case-button"} href={"#contact"} data-contact>
                      {"Read story"}
                    </a>
                  </div>
                </article>
                <article className={"borrower-story"}>
                  <img
                    className={"case-image"}
                    src={"/assets/case-study-campus.jpg"}
                    alt={"University campus"}
                    width={"1000"}
                    height={"655"}
                    loading={"lazy"}
                  />
                  <div className={"case-content"}>
                    <h4>{"Mandeep: releasing family collateral"}</h4>
                    <a className={"case-button"} href={"#contact"} data-contact>
                      {"Read story"}
                    </a>
                  </div>
                </article>
                <article className={"borrower-story"}>
                  <img
                    className={"case-image"}
                    src={"/assets/case-study-campus.jpg"}
                    alt={"University campus"}
                    width={"1000"}
                    height={"655"}
                    loading={"lazy"}
                  />
                  <div className={"case-content"}>
                    <h4>{"Kajal: reducing repayments in India"}</h4>
                    <a className={"case-button"} href={"#contact"} data-contact>
                      {"Read story"}
                    </a>
                  </div>
                </article>
                <article className={"borrower-story"}>
                  <img
                    className={"case-image"}
                    src={"/assets/case-study-campus.jpg"}
                    alt={"University campus"}
                    width={"1000"}
                    height={"655"}
                    loading={"lazy"}
                  />
                  <div className={"case-content"}>
                    <h4>{"Vandana: moving to USD"}</h4>
                    <a className={"case-button"} href={"#contact"} data-contact>
                      {"Read story"}
                    </a>
                  </div>
                </article>
                <article className={"borrower-story"}>
                  <img
                    className={"case-image"}
                    src={"/assets/case-study-campus.jpg"}
                    alt={"University campus"}
                    width={"1000"}
                    height={"655"}
                    loading={"lazy"}
                  />
                  <div className={"case-content"}>
                    <h4>{"Abhijit: returning to INR"}</h4>
                    <a className={"case-button"} href={"#contact"} data-contact>
                      {"Read story"}
                    </a>
                  </div>
                </article>
                <article className={"borrower-story"}>
                  <img
                    className={"case-image"}
                    src={"/assets/case-study-campus.jpg"}
                    alt={"University campus"}
                    width={"1000"}
                    height={"655"}
                    loading={"lazy"}
                  />
                  <div className={"case-content"}>
                    <h4>{"Shashank: lowering monthly repayments"}</h4>
                    <a className={"case-button"} href={"#contact"} data-contact>
                      {"Read story"}
                    </a>
                  </div>
                </article>
                <article className={"borrower-story"}>
                  <img
                    className={"case-image"}
                    src={"/assets/case-study-campus.jpg"}
                    alt={"University campus"}
                    width={"1000"}
                    height={"655"}
                    loading={"lazy"}
                  />
                  <div className={"case-content"}>
                    <h4>{"Refinancing after missed payments"}</h4>
                    <a className={"case-button"} href={"#contact"} data-contact>
                      {"Read story"}
                    </a>
                  </div>
                </article>
                <article className={"borrower-story"}>
                  <img
                    className={"case-image"}
                    src={"/assets/case-study-campus.jpg"}
                    alt={"University campus"}
                    width={"1000"}
                    height={"655"}
                    loading={"lazy"}
                  />
                  <div className={"case-content"}>
                    <h4>{"Arjun: refinancing on STEM OPT"}</h4>
                    <a className={"case-button"} href={"#contact"} data-contact>
                      {"Read story"}
                    </a>
                  </div>
                </article>
                <article className={"borrower-story"}>
                  <img
                    className={"case-image"}
                    src={"/assets/case-study-campus.jpg"}
                    alt={"University campus"}
                    width={"1000"}
                    height={"655"}
                    loading={"lazy"}
                  />
                  <div className={"case-content"}>
                    <h4>{"A Cornell MBA journey"}</h4>
                    <a className={"case-button"} href={"#contact"} data-contact>
                      {"Read story"}
                    </a>
                  </div>
                </article>
                <article className={"borrower-story"}>
                  <img
                    className={"case-image"}
                    src={"/assets/case-study-campus.jpg"}
                    alt={"University campus"}
                    width={"1000"}
                    height={"655"}
                    loading={"lazy"}
                  />
                  <div className={"case-content"}>
                    <h4>{"Refinancing in two stages"}</h4>
                    <a className={"case-button"} href={"#contact"} data-contact>
                      {"Read story"}
                    </a>
                  </div>
                </article>
                <article className={"borrower-story"}>
                  <img
                    className={"case-image"}
                    src={"/assets/case-study-campus.jpg"}
                    alt={"University campus"}
                    width={"1000"}
                    height={"655"}
                    loading={"lazy"}
                  />
                  <div className={"case-content"}>
                    <h4>{"Student life in London"}</h4>
                    <a className={"case-button"} href={"#contact"} data-contact>
                      {"Read story"}
                    </a>
                  </div>
                </article>
                <article className={"borrower-story"}>
                  <img
                    className={"case-image"}
                    src={"/assets/case-study-campus.jpg"}
                    alt={"University campus"}
                    width={"1000"}
                    height={"655"}
                    loading={"lazy"}
                  />
                  <div className={"case-content"}>
                    <h4>{"Opening an NRI account abroad"}</h4>
                    <a className={"case-button"} href={"#contact"} data-contact>
                      {"Read story"}
                    </a>
                  </div>
                </article>
                <article className={"borrower-story"}>
                  <img
                    className={"case-image"}
                    src={"/assets/case-study-campus.jpg"}
                    alt={"University campus"}
                    width={"1000"}
                    height={"655"}
                    loading={"lazy"}
                  />
                  <div className={"case-content"}>
                    <h4>{"Reconsidering a German master\u2019s"}</h4>
                    <a className={"case-button"} href={"#contact"} data-contact>
                      {"Read story"}
                    </a>
                  </div>
                </article>
                <article className={"borrower-story"}>
                  <img
                    className={"case-image"}
                    src={"/assets/case-study-campus.jpg"}
                    alt={"University campus"}
                    width={"1000"}
                    height={"655"}
                    loading={"lazy"}
                  />
                  <div className={"case-content"}>
                    <h4>{"Students share their experiences"}</h4>
                    <a className={"case-button"} href={"#contact"} data-contact>
                      {"Read story"}
                    </a>
                  </div>
                </article>
                <article className={"borrower-story"}>
                  <img
                    className={"case-image"}
                    src={"/assets/case-study-campus.jpg"}
                    alt={"University campus"}
                    width={"1000"}
                    height={"655"}
                    loading={"lazy"}
                  />
                  <div className={"case-content"}>
                    <h4>{"Education funding experiences"}</h4>
                    <a className={"case-button"} href={"#contact"} data-contact>
                      {"Read story"}
                    </a>
                  </div>
                </article>
                <article className={"borrower-story"}>
                  <img
                    className={"case-image"}
                    src={"/assets/case-study-campus.jpg"}
                    alt={"University campus"}
                    width={"1000"}
                    height={"655"}
                    loading={"lazy"}
                  />
                  <div className={"case-content"}>
                    <h4>{"Borrower savings in practice"}</h4>
                    <a className={"case-button"} href={"#contact"} data-contact>
                      {"Read story"}
                    </a>
                  </div>
                </article>
                <article className={"borrower-story"}>
                  <img
                    className={"case-image"}
                    src={"/assets/case-study-campus.jpg"}
                    alt={"University campus"}
                    width={"1000"}
                    height={"655"}
                    loading={"lazy"}
                  />
                  <div className={"case-content"}>
                    <h4>{"Personal statements for Harvard"}</h4>
                    <a className={"case-button"} href={"#contact"} data-contact>
                      {"Read story"}
                    </a>
                  </div>
                </article>
                <article className={"borrower-story"}>
                  <img
                    className={"case-image"}
                    src={"/assets/case-study-campus.jpg"}
                    alt={"University campus"}
                    width={"1000"}
                    height={"655"}
                    loading={"lazy"}
                  />
                  <div className={"case-content"}>
                    <h4>{"Inside the Brandeis experience"}</h4>
                    <a className={"case-button"} href={"#contact"} data-contact>
                      {"Read story"}
                    </a>
                  </div>
                </article>
              </div>
            </section>
          </div>
        </section>
        <section className={"booking-cta"} aria-labelledby={"booking-heading"}>
          <div className={"wrap booking-cta-layout"}>
            <div>
              <h2 id={"booking-heading"}>
                {"Let\u2019s find a better way"}
                <br />
                {"to repay your loan."}
              </h2>
            </div>
            <div className={"booking-cta-actions"}>
              <button type={"button"} className={"button primary"} data-contact>
                {"Book a call"}
              </button>
              <button
                type={"button"}
                className={"button contact-whatsapp"}
                data-contact
              >
                <img
                  src={"/assets/whatsapp-button.png"}
                  alt={""}
                  aria-hidden={"true"}
                />
                {"Chat on WhatsApp"}
              </button>
            </div>
          </div>
        </section>
        <section className={"section faq"} aria-labelledby={"faq-heading"}>
          <div className={"wrap faq-layout"}>
            <div className={"section-heading"}>
              <h2 id={"faq-heading"}>{"FAQ"}</h2>
            </div>
            <div className={"faq-list"}>
              <details name={"refinance-faq"} open>
                <summary>
                  <span>{"How to refinance student loans?"}</span>
                </summary>
                <p>
                  {
                    "Share your current loan details, compare eligible lender offers, then complete the lender\u2019s application and document process."
                  }
                </p>
              </details>
              <details name={"refinance-faq"}>
                <summary>
                  <span>
                    {"How much can I save by refinancing my education loan?"}
                  </span>
                </summary>
                <p>
                  {
                    "Your potential savings depend on the balance, interest rate, remaining term, fees and approved refinance offer. Use the calculator for an illustrative comparison."
                  }
                </p>
              </details>
              <details name={"refinance-faq"}>
                <summary>
                  <span>{"Can I switch from an INR loan to a USD loan?"}</span>
                </summary>
                <p>
                  {
                    "That depends on lender eligibility, residency and your financial profile. An expert can explain the options available for your situation."
                  }
                </p>
              </details>
              <details name={"refinance-faq"}>
                <summary>
                  <span>
                    {"Does refinancing affect my CIBIL or credit score?"}
                  </span>
                </summary>
                <p>
                  {
                    "Checking and applying may involve a lender credit inquiry. Ask the lender whether it is a soft or hard inquiry before proceeding."
                  }
                </p>
              </details>
              <details name={"refinance-faq"}>
                <summary>
                  <span>
                    {
                      "What documents are required for education loan refinancing?"
                    }
                  </span>
                </summary>
                <p>
                  {
                    "Requirements vary, but lenders commonly ask for identity, income, employment and current-loan documents."
                  }
                </p>
              </details>
              <details name={"refinance-faq"}>
                <summary>
                  <span>
                    {
                      "Can I refinance if I\u2019m still studying or on OPT/F-1?"
                    }
                  </span>
                </summary>
                <p>
                  {
                    "Eligibility varies by lender, programme stage and income profile. Discuss your current status with an expert before applying."
                  }
                </p>
              </details>
              <details name={"refinance-faq"}>
                <summary>
                  <span>
                    {"Is Section 80E tax benefit available after refinancing?"}
                  </span>
                </summary>
                <p>
                  {
                    "Tax treatment depends on your circumstances and the loan structure. Consult a qualified tax professional for advice specific to you."
                  }
                </p>
              </details>
              <details name={"refinance-faq"}>
                <summary>
                  <span>{"What is the minimum loan amount to refinance?"}</span>
                </summary>
                <p>
                  {
                    "Each lender sets its own minimum balance and other eligibility requirements."
                  }
                </p>
              </details>
              <details name={"refinance-faq"}>
                <summary>
                  <span>
                    {
                      "Can I remove my parents as cosigners through refinancing?"
                    }
                  </span>
                </summary>
                <p>
                  {
                    "Some refinance products may allow a borrower to qualify without the original cosigner, subject to lender approval and eligibility."
                  }
                </p>
              </details>
              <details name={"refinance-faq"}>
                <summary>
                  <span>
                    {
                      "What is the difference between refinance and balance transfer?"
                    }
                  </span>
                </summary>
                <p>
                  {
                    "Both replace an existing loan, but the product structure, lender, currency and terms can differ. Review the full terms before choosing."
                  }
                </p>
              </details>
              <details name={"refinance-faq"}>
                <summary>
                  <span>
                    {
                      "Which is better\u2014refinancing with an Indian bank or a US lender?"
                    }
                  </span>
                </summary>
                <p>
                  {
                    "The right option depends on eligibility, rate, currency, fees and your long-term plans. Compare approved offers side by side."
                  }
                </p>
              </details>
              <details name={"refinance-faq"}>
                <summary>
                  <span>
                    {
                      "Can I refinance an SBI, Avanse or Credila education loan?"
                    }
                  </span>
                </summary>
                <p>
                  {
                    "Eligibility depends on the receiving lender\u2019s criteria and your loan, income and credit profile."
                  }
                </p>
              </details>
            </div>
          </div>
        </section>
      </main>
      <footer className={"site-footer"}>
        <div className={"wrap"}>
          <div className={"footer-main"}>
            <div className={"footer-brand"}>
              <img
                className={"footer-logo"}
                src={"/assets/gradright-white.svg"}
                alt={"GradRight"}
                width={"142"}
                height={"32"}
              />
              <div className={"footer-socials"} aria-label={"Social platforms"}>
                <img
                  src={"/assets/instagram.svg"}
                  alt={"Instagram"}
                  width={"28"}
                  height={"28"}
                />
                <img
                  src={"/assets/youtube.svg"}
                  alt={"Youtube"}
                  width={"28"}
                  height={"28"}
                />
                <img
                  src={"/assets/whatsapp.svg"}
                  alt={"Whatsapp"}
                  width={"28"}
                  height={"28"}
                />
                <img
                  src={"/assets/linkedin.svg"}
                  alt={"Linkedin"}
                  width={"28"}
                  height={"28"}
                />
                <img
                  src={"/assets/x.svg"}
                  alt={"X"}
                  width={"28"}
                  height={"28"}
                />
              </div>
              <p>{"Explore your next step in student loan repayment."}</p>
              <div className={"footer-badges"}>
                <img
                  className={"footer-investor"}
                  src={"/assets/ivycap.png"}
                  alt={"Backed by IVYCAP"}
                  width={"163"}
                  height={"66"}
                />
                <div className={"footer-certifications"}>
                  <img
                    src={"/assets/google-rating.png"}
                    alt={"Google rating: 4.8 stars"}
                    width={"145"}
                    height={"25"}
                  />
                  <img
                    src={"/assets/iso-certified.png"}
                    alt={"ISO Certified"}
                    width={"127"}
                    height={"25"}
                  />
                </div>
              </div>
            </div>
            <nav className={"footer-links"} aria-label={"Footer navigation"}>
              <div>
                <a href={"#calculator"}>{"Calculator"}</a>
                <a href={"#stories"}>{"Success Stories"}</a>
              </div>
              <div>
                <a href={"#contact"} data-contact>
                  {"Book a call"}
                </a>
                <a href={"/auth"}>{"Log in"}</a>
              </div>
            </nav>
          </div>
          <div className={"footer-bottom"}>
            <small>
              {"\u00a9 "}
              <span id={"year"}></span>
              {
                " GradRight. Refinancing is subject to lender eligibility, approval and terms."
              }
            </small>
          </div>
        </div>
      </footer>
    </>
  );
}
