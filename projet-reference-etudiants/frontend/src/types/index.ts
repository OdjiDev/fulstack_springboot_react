/**
 * Types partagés avec l'API Spring.
 *
 * Le JSON renvoyé par /api/students ressemble à :
 * {
 *   "id": 1,
 *   "firstName": "Alice",
 *   "lastName": "Dupont",
 *   "email": "alice.dupont@ecosup.fr",
 *   "birthDate": "2002-04-12"
 * }
 */
export interface Student {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  birthDate: string | null;
}

/** Données envoyées au backend (l'id est généré par la base). */
export interface StudentInput {
  firstName: string;
  lastName: string;
  email: string;
  birthDate: string | null;
}

/*
 * ---------------------------------------------------------------------------
 * À COMPLÉTER PAR LES ÉTUDIANTS (voir GUIDE-ETUDIANT.md, parties C et D)
 *
 * export interface Course {
 *   id: number;
 *   title: string;
 *   description: string | null;
 *   credits: number;
 * }
 *
 * export interface CourseInput {
 *   title: string;
 *   description: string | null;
 *   credits: number;
 * }
 *
 * export interface Enrollment {
 *   id: number;
 *   studentId: number;
 *   courseId: number;
 *   enrollmentDate: string;
 * }
 *
 * export interface EnrollmentInput {
 *   studentId: number;
 *   courseId: number;
 * }
 * ---------------------------------------------------------------------------
 */
