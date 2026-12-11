import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { studentApi } from "../api/studentApi";
import { isApiError } from "../api/axiosClient";
import { Alert } from "../components/Alert";
import { useStudents } from "../hooks/useStudents";
import type { Student } from "../types";
import { formatDate } from "../utils/date";

export default function StudentList() {
  const { students, isLoading, error, reload } = useStudents();
  const location = useLocation();
  const navigate = useNavigate();

  // Message transmis par StudentForm après une création / modification.
  const [success, setSuccess] = useState<string | null>(
    () => (location.state as { message?: string } | null)?.message ?? null,
  );
  const [actionError, setActionError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Nettoie le state de navigation pour qu'un rafraîchissement n'affiche pas
  // le message une deuxième fois.
  useEffect(() => {
    if (location.state) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate]);

  // Le message de succès disparaît tout seul après 5 secondes.
  useEffect(() => {
    if (!success) {
      return;
    }
    const timer = window.setTimeout(() => setSuccess(null), 5000);
    return () => window.clearTimeout(timer);
  }, [success]);

  async function handleDelete(student: Student) {
    const fullName = `${student.firstName} ${student.lastName}`;
    if (!window.confirm(`Supprimer l'étudiant ${fullName} ?`)) {
      return;
    }

    setDeletingId(student.id);
    setActionError(null);
    try {
      await studentApi.delete(student.id);
      setSuccess(`L'étudiant ${fullName} a été supprimé.`);
      await reload();
    } catch (err) {
      setActionError(
        isApiError(err) ? err.message : "La suppression a échoué.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section>
      <div className="page-head">
        <div>
          <p className="eyebrow">Verticale de r&eacute;f&eacute;rence</p>
          <h1>&Eacute;tudiants</h1>
          <p className="page-head__subtitle">
            Exemple complet &agrave; reproduire pour les cours et les
            inscriptions.
          </p>
        </div>
        <Link className="btn btn--primary" to="/students/new">
          + Nouvel &eacute;tudiant
        </Link>
      </div>

      {success && (
        <Alert variant="success" onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}
      {actionError && (
        <Alert variant="error" onClose={() => setActionError(null)}>
          {actionError}
        </Alert>
      )}

      {isLoading ? (
        <div className="card loading">
          <span className="spinner" aria-hidden="true" />
          Chargement des &eacute;tudiants&hellip;
        </div>
      ) : error ? (
        <div className="card">
          <Alert variant="error">{error}</Alert>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => void reload()}
          >
            R&eacute;essayer
          </button>
        </div>
      ) : students.length === 0 ? (
        <div className="card empty">
          <h2>Aucun &eacute;tudiant pour le moment</h2>
          <p>
            Commencez par cr&eacute;er un &eacute;tudiant pour tester le
            parcours complet.
          </p>
          <Link className="btn btn--primary" to="/students/new">
            Cr&eacute;er le premier &eacute;tudiant
          </Link>
        </div>
      ) : (
        <>
          <p className="result-count">
            {students.length} &eacute;tudiant{students.length > 1 ? "s" : ""}
          </p>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Nom</th>
                  <th scope="col">Pr&eacute;nom</th>
                  <th scope="col">Email</th>
                  <th scope="col">Naissance</th>
                  <th scope="col" className="table__actions-head">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id}>
                    <td className="cell-strong">{student.lastName}</td>
                    <td>{student.firstName}</td>
                    <td>
                      <a className="link" href={`mailto:${student.email}`}>
                        {student.email}
                      </a>
                    </td>
                    <td>{formatDate(student.birthDate)}</td>
                    <td>
                      <div className="row-actions">
                        <Link
                          className="btn btn--small btn--ghost"
                          to={`/students/${student.id}/edit`}
                        >
                          Modifier
                        </Link>
                        <button
                          type="button"
                          className="btn btn--small btn--danger-ghost"
                          onClick={() => void handleDelete(student)}
                          disabled={deletingId === student.id}
                        >
                          {deletingId === student.id
                            ? "Suppression\u2026"
                            : "Supprimer"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
