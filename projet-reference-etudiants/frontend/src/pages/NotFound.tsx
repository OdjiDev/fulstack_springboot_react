import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="card empty">
      <p className="eyebrow">Erreur 404</p>
      <h1>Page introuvable</h1>
      <p>Cette adresse ne correspond à aucune page de l'application.</p>
      <Link className="btn btn--primary" to="/students">
        Retour aux étudiants
      </Link>
    </section>
  );
}
