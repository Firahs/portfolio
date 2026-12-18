import type { GalleryItem } from '@/data/gallery';
import type { Profile } from './profile';
import { SocialLinks } from './SocialLinks';
import { Photo } from './PublicUI';

export default function About({ profile, gallery }: { profile: Profile; gallery: GalleryItem[] }) {
  const { about, focusAreas } = profile;
  const paragraphs = Array.isArray(about.description) ? about.description : [about.description];
  const photo = gallery.find(
    (item) =>
      item.src &&
      item.src !== profile.portrait &&
      !item.src.endsWith('/images/portrait.png') &&
      /university|workshop|campus/i.test([item.title, item.category, item.caption].join(' ')),
  );
  return (
    <section id="about">
      <div className="frame aboutGrid">
        <figure>
          <div className="aboutPhoto">
            <Photo
              src={photo?.src || '/images/card%20profile.jpeg'}
              alt={photo?.title || profile.name}
              sizes="(max-width: 767px) 90vw, 380px"
            />
          </div>
          {photo && <figcaption>{photo.title}</figcaption>}
        </figure>
        <div>
          <h2>{about.heading?.toLowerCase() || 'About me'}</h2>
          <h3>{about.subheading}</h3>
          <p>{paragraphs[0]}</p>
          <details className="bio">
            <summary>More about me</summary>
            {paragraphs.slice(1).map((text, i) => (
              <p key={i}>{text}</p>
            ))}
            {focusAreas?.length ? <p>{focusAreas.join(' · ')}</p> : null}
            <dl>
              {about.highlights?.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {about.philosophy && <blockquote>{about.philosophy}</blockquote>}
            <SocialLinks profile={profile} />
            {profile.cvUrl && (
              <a href={profile.cvUrl} className="external" download>
                Download CV
              </a>
            )}
          </details>
        </div>
      </div>
    </section>
  );
}
