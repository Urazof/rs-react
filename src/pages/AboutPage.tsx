// About page: author info and an external link to the RS School React course.
export function AboutPage() {
  return (
    <>
      <h1>About</h1>
      <section aria-labelledby="about-author">
        <h2 id="about-author">Author</h2>
        <p>
          Urazof, student of the RS School React course.{' '}
          <a href="https://github.com/Urazof" target="_blank" rel="noreferrer">
            GitHub profile
          </a>
        </p>
      </section>
      <section aria-labelledby="about-course">
        <h2 id="about-course">Course</h2>
        <p>
          This app is a task of the{' '}
          <a href="https://rs.school/courses/reactjs" target="_blank" rel="noreferrer">
            RS School React course
          </a>
          : a character catalog with routing, built on the Rick and Morty API.
        </p>
      </section>
    </>
  );
}
