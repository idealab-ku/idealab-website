import { PageHero, SiteFrame } from "../components";
import { featuredEvents, labLifeEvents } from "../content/lab-life";
import { sitePath } from "../site-path";
import { pageMetadata } from "../seo";

export const metadata = pageMetadata({ title: "Events", description: "IDEA Lab tutorials, workshops, invited talks, conferences, research events, and lab activities.", path: "/events" });

const galleryYears = [...new Set(labLifeEvents.map((event) => event.year))].sort((a, b) => b - a);

export default function Events() {
  return (
    <SiteFrame>
      <PageHero index="05" eyebrow="Events" title="Events" intro="Tutorials, workshops, talks, conferences, and life at IDEA Lab." />
      <section className="event-section event-gallery-section shell">
        <div className="event-section-heading"><h2>Gallery</h2></div>
        {galleryYears.map((year) => (
          <div className="gallery-year" key={year}>
            <h3 className="gallery-year-heading">{year}</h3>
            <div className="gallery">
              {labLifeEvents.filter((event) => event.year === year).map((event, index) => (
                <figure key={event.id}>
                  {event.cropTop ? <div className="gallery-photo-crop"><img src={sitePath(event.image)} alt={event.title} /></div> : <img src={sitePath(event.image)} alt={event.title} />}
                  <figcaption><span>{String(index + 1).padStart(2, "0")}</span>{event.title}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        ))}
      </section>
      <section className="event-section shell">
        <div className="event-section-heading"><h2>Tutorials &amp; Workshops</h2></div>
        <div className="event-list">
          {featuredEvents.map((event) => (
            <a href={sitePath(event.href)} key={event.id} className={event.category === "workshop" ? "event-card-collaboration" : "event-card-with-image"}>
              <div className="event-card-visual"><img src={sitePath(event.image)} alt={`${event.title} mark`} /></div>
              <div className="event-card-body">
                <div><h2>{event.title}</h2><time dateTime={event.dateTime}>{event.date}</time><p>{event.subtitle}</p></div>
                <span className="event-arrow" aria-hidden="true">↗︎</span>
              </div>
            </a>
          ))}
        </div>
      </section>
    </SiteFrame>
  );
}
