import { NavLink } from "react-router-dom";

export function NavBar() {
  return (
    <header className="navbar">
      <div className="navbar__inner">
        <NavLink to="/students" className="brand">
          <span className="brand__mark" aria-hidden="true">
            E
          </span>
          <span className="brand__text">
            <strong>EcoSup</strong>
            <small>Projet fullstack &middot; r&eacute;f&eacute;rence</small>
          </span>
        </NavLink>

        <nav className="nav" aria-label="Navigation principale">
          <NavLink
            to="/students"
            className={({ isActive }) =>
              isActive ? "nav__link nav__link--active" : "nav__link"
            }
          >
            &Eacute;tudiants
          </NavLink>

          {/*
            TODO étudiants (GUIDE-ETUDIANT.md, parties C et D) :
            ajouter ici les deux liens ci-dessous une fois les pages créées.

            <NavLink to="/courses" className={...}>Cours</NavLink>
            <NavLink to="/enrollments" className={...}>Inscriptions</NavLink>
          */}
        </nav>
      </div>
    </header>
  );
}
