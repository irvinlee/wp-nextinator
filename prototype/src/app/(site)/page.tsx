import Link from 'next/link';
import { listPages } from '@/pages';

export default function Home() {
  return (
    <main style={{ padding: '2rem' }}>
      <h1>Generated pages</h1>
      <ul>
        {listPages().map(({ site, path, title }) => (
          <li key={path}>
            <Link href={path}>
              {title} ({site} site)
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
