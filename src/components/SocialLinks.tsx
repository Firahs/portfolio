import { External } from './PublicUI';
import type { Profile } from './profile';

export function SocialLinks({ profile }: { profile: Profile }) {
  const { github, linkedin, tryhackme, website } = profile.social;
  return (
    <div className="links">
      <External href={github}>GitHub</External>
      <External href={linkedin}>LinkedIn</External>
      <External href={tryhackme}>TryHackMe</External>
      <External href={website}>Website</External>
    </div>
  );
}
