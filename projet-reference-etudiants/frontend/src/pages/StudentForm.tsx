import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { isApiError } from "../api/axiosClient";
import { studentApi } from "../api/studentApi";
import { Alert } from "../components/Alert";
import type { StudentInput } from "../types";
import { todayIso } from "../utils/date";

interface FormValues {
  firstName: string;
  lastName: string;
  email: string;
  birthDate: string;
}

const EMPTY_FORM: FormValues = {
  firstName: "",
  lastName: "",
  email: "",
  birthDate: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Formulaire réutilisable pour la création et la modification.
 * En modification, l'id est lu dans l'URL (/students/:id/edit).
 */
export default function StudentForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const isEdit = id !== undefined;
  const studentId = isEdit ? Number(id) : null;
  const invalidId = studentId !== null && Number.isNaN(studentId);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ defaultValues: EMPTY_FORM });

  const [isLoading, setIsLoading] = useState(isEdit && !invalidId);
  const [loadError, setLoadError] = useState<string | null>(
    invalidId ? "Identifiant d'étudiant invalide." : null,
  );
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Chargement des valeurs existantes en mode modification.
  useEffect(() => {
    if (!isEdit || invalidId || studentId === null) {
      return;
    }

    let active = true;
    setIsLoading(true);

    studentApi
      .getById(studentId)
      .then((student) => {
        if (!active) {
          return;
        }
        reset({
          firstName: student.firstName,
          lastName: student.lastName,
          email: student.email,
          birthDate: student.birthDate ?? "",
        });
      })
      .catch((err) => {
        if (active) {
          setLoadError(
            isApiError(err) ? err.message : "Chargement impossible.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isEdit, invalidId, studentId, reset]);

  async function save(values: FormValues) {
    setSubmitError(null);

    const payload: StudentInput = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      birthDate: values.birthDate === "" ? null : values.birthDate,
    };

    try {
      if (isEdit && studentId !== null) {
        await studentApi.update(studentId, payload);
        navigate("/students", {
          state: { message: "Étudiant modifié avec succès." },
        });
      } else {
        await studentApi.create(payload);
        navigate("/students", {
          state: { message: "Étudiant créé avec succès." },
        });
      }
    } catch (err) {
      if (!isApiError(err)) {
        setSubmitError("Une erreur inattendue est survenue.");
        return;
      }

      // 400 : Spring renvoie fieldErrors -> on les place sous les champs.
      if (err.status === 400) {
        let mapped = false;
        (Object.keys(EMPTY_FORM) as Array<keyof FormValues>).forEach((field) => {
          const message = err.fieldErrors[field];
          if (message) {
            setError(field, { type: "server", message });
            mapped = true;
          }
        });
        setSubmitError(
          mapped ? "Corrigez les champs signalés puis réessayez." : err.message,
        );
        return;
      }

      // 409 (email déjà utilisé) et autres erreurs : message global.
      setSubmitError(err.message);
    }
  }

  if (loadError) {
    return (
      <section>
        <div className="page-head">
          <div>
            <p className="eyebrow">Modification</p>
            <h1>Étudiant indisponible</h1>
          </div>
        </div>
        <div className="card">
          <Alert variant="error">{loadError}</Alert>
          <Link className="btn btn--secondary" to="/students">
            Retour à la liste
          </Link>
        </div>
      </section>
    );
  }

  if (isLoading) {
    return (
      <div className="card loading">
        <span className="spinner" aria-hidden="true" />
        Chargement de l'étudiant&hellip;
      </div>
    );
  }

  return (
    <section className="form-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">
            {isEdit ? "Modification" : "Création"}
          </p>
          <h1>{isEdit ? "Modifier un étudiant" : "Nouvel étudiant"}</h1>
          <p className="page-head__subtitle">
            Les champs marqués d'un astérisque (*) sont obligatoires.
          </p>
        </div>
      </div>

      <form className="card form" onSubmit={handleSubmit(save)} noValidate>
        {submitError && (
          <Alert variant="error" onClose={() => setSubmitError(null)}>
            {submitError}
          </Alert>
        )}

        <div className="form__grid">
          <div className="field">
            <label htmlFor="firstName">Prénom *</label>
            <input
              id="firstName"
              type="text"
              placeholder="Alice"
              autoComplete="given-name"
              aria-invalid={errors.firstName ? "true" : "false"}
              {...register("firstName", {
                required: "Le prénom est obligatoire.",
                maxLength: {
                  value: 50,
                  message: "50 caractères maximum.",
                },
              })}
            />
            {errors.firstName && (
              <p className="field__error" role="alert">
                {errors.firstName.message}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="lastName">Nom *</label>
            <input
              id="lastName"
              type="text"
              placeholder="Dupont"
              autoComplete="family-name"
              aria-invalid={errors.lastName ? "true" : "false"}
              {...register("lastName", {
                required: "Le nom est obligatoire.",
                maxLength: {
                  value: 50,
                  message: "50 caractères maximum.",
                },
              })}
            />
            {errors.lastName && (
              <p className="field__error" role="alert">
                {errors.lastName.message}
              </p>
            )}
          </div>
        </div>

        <div className="field">
          <label htmlFor="email">Email *</label>
          <input
            id="email"
            type="email"
            placeholder="alice.dupont@ecosup.fr"
            autoComplete="email"
            aria-invalid={errors.email ? "true" : "false"}
            {...register("email", {
              required: "L'email est obligatoire.",
              pattern: {
                value: EMAIL_PATTERN,
                message: "Le format de l'email est invalide.",
              },
              maxLength: {
                value: 100,
                message: "100 caractères maximum.",
              },
            })}
          />
          <p className="field__hint">
            L'email doit être unique. Le backend répond 409 s'il est déjà
            utilisé.
          </p>
          {errors.email && (
            <p className="field__error" role="alert">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="field field--short">
          <label htmlFor="birthDate">Date de naissance (facultative)</label>
          <input
            id="birthDate"
            type="date"
            max={todayIso()}
            aria-invalid={errors.birthDate ? "true" : "false"}
            {...register("birthDate", {
              validate: (value) =>
                value === "" ||
                value < todayIso() ||
                "La date de naissance doit être dans le passé.",
            })}
          />
          <p className="field__hint">
            Format AAAA-MM-JJ. Laissez vide si elle est inconnue.
          </p>
          {errors.birthDate && (
            <p className="field__error" role="alert">
              {errors.birthDate.message}
            </p>
          )}
        </div>

        <div className="form__actions">
          <Link className="btn btn--secondary" to="/students">
            Annuler
          </Link>
          <button
            type="submit"
            className="btn btn--primary"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Enregistrement\u2026"
              : isEdit
                ? "Enregistrer les modifications"
                : "Créer l'étudiant"}
          </button>
        </div>
      </form>
    </section>
  );
}
