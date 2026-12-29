export function List({ loading, count, table, Skeleton }) {
  const rows = Array.from({ length: count }, (_, index) => {
    const title = loading ? <Skeleton /> : 'Profile name';
    const bio = loading ? <Skeleton /> : 'An example biography with some text';
    return table ? (
      <tr key={index}>
        <td>{title}</td>
        <td>{bio}</td>
      </tr>
    ) : (
      <article key={index}>
        <h3>{title}</h3>
        <p>{bio}</p>
      </article>
    );
  });
  return table ? (
    <table>
      <tbody>{rows}</tbody>
    </table>
  ) : (
    rows
  );
}
