import { sections } from './sections';
import { ArrowUp } from 'lucide-react';
import type { Profile } from './profile';
import { SocialLinks } from './SocialLinks';

export default function Footer({ profile }: { profile: Profile }) {
  return (
    <footer>
      <div className="frame">
        <span>© {profile.name}</span>
        <SocialLinks profile={profile} />
        <a className="external" href="#top">
          Back to top <ArrowUp size={16} />
        </a>
        <details>
          <summary>Quick links</summary>
          <nav aria-label="Footer">
            {sections.map((section) => (
              <a href={'/#' + section.toLowerCase()} key={section}>
                {section}
              </a>
            ))}
          </nav>
        </details>
      </div>
    </footer>
  );
}
