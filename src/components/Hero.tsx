import { ArrowUpRight, FileText, MapPin } from 'lucide-react';
import type { Profile } from './profile';
import type { profile as sample } from '@/data/profile';
import { Photo } from './PublicUI';
import TerminalCard from './TerminalCard';
import Stats from './Stats';

type HeroProps = {
  profile: Profile;
  stats: typeof sample.stats;
  work: string[];
  research: string[];
  skills: string[];
};

export default function Hero({ profile, stats, work, research, skills }: HeroProps) {
  const { firstName, middleName, lastName, title, eyebrow, location, portrait, cvUrl } = profile;
  const given = middleName || firstName || profile.name || '';
  const shortName = given && given === given.toUpperCase() ? given[0] + given.slice(1).toLowerCase() : given;
  const role = eyebrow || title?.split('|')[0];
  const terminal = {
    whoami: profile.terminalLines?.length
      ? profile.terminalLines
      : [profile.name, profile.university, ...(profile.university?.includes(location) ? [] : [location])],
    work,
    research,
    skills,
  };

  return (
    <section id="home" className={portrait ? 'hero' : 'hero textOnly'}>
      <div className="frame introduction">
        <div className="introCopy">
          <div className="designation">{role}</div>
          <h1>
            <span className="longName">
              {firstName || middleName || lastName ? (
                <>
                  {firstName} <em>{middleName}</em> {lastName}
                </>
              ) : (
                profile.name
              )}
            </span>
            <span className="greeting">
              Hey, I’m {shortName}
              <em>.</em>
            </span>
          </h1>
          <p className="roles">
            {title
              ?.split('|')
              .map((s) => s.trim())
              .join('  ·  ')}
          </p>
          <div className="byline">
            <span>{role?.toLowerCase()}</span>
            {location && (
              <span>
                <MapPin size={15} />
                {location}
              </span>
            )}
          </div>
          <p className="tagline">{profile.tagline}</p>
          <div className="actions">
            <a className="action toWork" href="#projects">
              View Projects <ArrowUpRight size={18} />
            </a>
            <a className="action toContact" href="#contact">
              Get in touch <ArrowUpRight size={18} />
            </a>
            {cvUrl && (
              <a className="action secondary" href={cvUrl} target="_blank" rel="noopener noreferrer">
                <FileText size={17} />
                View CV
              </a>
            )}
          </div>
          <Stats items={stats} />
        </div>
        <div className="portraitStage">
          {portrait && (
            <div className="portrait">
              <div className="crop">
                <Photo
                  src={portrait}
                  alt={profile.name}
                  sizes="(max-width: 767px) 260px, (max-width: 1100px) 36vw, 440px"
                  priority
                />
              </div>
            </div>
          )}
          <TerminalCard outputs={terminal} />
        </div>
      </div>
    </section>
  );
}
