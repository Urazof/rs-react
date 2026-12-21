// Search form: a GET form, so submitting puts ?search=...&page=1 into the URL and the route loader reloads.
import { Form, useSearchParams } from 'react-router';

export function SearchForm() {
  const [searchParams] = useSearchParams();
  const search = searchParams.get('search') ?? '';

  return (
    <search>
      <Form method="get">
        {/* key re-creates the uncontrolled input when the URL changes (back/forward), so it shows the URL value */}
        <input key={search} type="search" name="search" defaultValue={search} aria-label="Search" />
        <input type="hidden" name="page" value="1" />
        <button type="submit">Search</button>
      </Form>
    </search>
  );
}
