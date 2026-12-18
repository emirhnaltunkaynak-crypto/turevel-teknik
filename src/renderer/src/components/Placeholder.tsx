export default function Placeholder(props: { title: string; phase: string; text: string }): React.JSX.Element {
  return (
    <section className="page">
      <h1>{props.title}</h1>
      <p className="muted">{props.text}</p>
      <div className="card notice">
        <span className="badge info">{props.phase}</span> Bu ekran {props.phase} kapsamında gelecek.
      </div>
    </section>
  )
}
