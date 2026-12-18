import type { Education as Entry } from '@/data/education';
import { External, Photo } from './PublicUI';

// Metadata helper for institutions to resolve logos & verified website links
function getInstitutionMeta(item: Entry) {
  const id = (item?.id || '').toLowerCase();
  const inst = (item?.institution || '').toLowerCase();

  if (id.includes('bsc') || id.includes('cse') || inst.includes('islamic university')) {
    return {
      logo: item.logo || '/images/varsity_logo.png',
      website: item.website || 'https://www.iu.ac.bd/',
    };
  }
  if (id.includes('hsc') || inst.includes('azimuddin')) {
    return {
      logo: item.logo || '/images/collage_logo_hsc.png',
      website: item.website || 'https://kacgazipur.edu.bd/',
    };
  }
  if (id.includes('ssc') || inst.includes('kurchai')) {
    return {
      logo: item.logo || '/images/ssc_logo.png',
      website: item.website || undefined,
    };
  }
  return {
    logo: item.logo || undefined,
    website: item.website || undefined,
  };
}

export default function Education({ education }: { education: Entry[] }) {
  return (
    <section id="education">
      <div className="frame">
        <h2>Education</h2>
        {!education.length && <p>No education entries yet.</p>}
        {education.map((entry) => {
          const meta = getInstitutionMeta(entry);
          return (
            <details key={entry.id} className="entry">
              <summary>
                {meta.logo && (
                  <span className="org">
                    <Photo src={meta.logo} alt="" sizes="44px" />
                  </span>
                )}
                <span className="rowText">
                  <strong>{entry.degree}</strong>
                  <span>{entry.institution}</span>
                </span>
                <span className="date">{entry.duration}</span>
              </summary>
              <div className="details">
                <p>{[entry.department, entry.status, entry.cgpa].filter(Boolean).join(' · ')}</p>
                <p>{entry.description}</p>
                <p>{entry.coursework?.join(' · ')}</p>
                <External href={meta.website}>Visit institution</External>
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}
