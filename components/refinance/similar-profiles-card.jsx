import { CASE_STUDIES } from "../../lib/published-stories.mjs";
import "./published-stories-card.css";
const profiles = [
  { name: "Akshat", university: "Monash University", country: "Australia", amount: "₹20 lakh top-up" },
  { name: "Kajal", country: "India (returned after study)", after: "9.99%" },
  { name: "Aditya", university: "New England College", country: "United States" },
];
const missing = "Not published";
export default function SimilarProfilesCard({ card }) {
  const ranked = profiles.map((profile, index) => ({ ...profile, source: CASE_STUDIES[index].href, matches: [
    profile.university?.toLowerCase() === card.criteria.university.toLowerCase() && "University",
    profile.country?.toLowerCase() === card.criteria.country.toLowerCase() && "Country",
  ].filter(Boolean) })).sort((a, b) => b.matches.length - a.matches.length);
  return <div className="published-story-track" role="region" aria-label="Published borrower profiles, scroll horizontally" tabIndex={0}>
    {ranked.map(profile => <article key={profile.name}>
      <div className="profile-avatar" aria-label={`${profile.name} initials`}>{profile.name.slice(0, 1)}</div>
      <h4>{profile.name}</h4>
      <small>{profile.matches.length ? `Matches: ${profile.matches.join(", ")}` : "Published reference profile"}</small>
      <dl>{[["University", profile.university], ["Country", profile.country], ["Course", null], ["Loan amount", profile.amount], ["Tenure", null], ["Interest before", null], ["Interest after", profile.after]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || missing}</dd></div>)}</dl>
      <a href={profile.source} target="_blank" rel="noreferrer">Read borrower story</a>
    </article>)}
  </div>;
}
