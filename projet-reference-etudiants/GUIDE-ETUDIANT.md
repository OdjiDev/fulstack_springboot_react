# Guide étudiant — À vous de jouer : `Course` et `Enrollment`

## 0. Le principe

La verticale **Student** est entièrement fournie : elle sert de **modèle de référence**.
Votre travail consiste à développer les deux verticales manquantes, **backend puis frontend** :

1. **Course** (cours) — la plus simple : un CRUD classique, sans relation.
2. **Enrollment** (inscription) — la plus intéressante : deux clés étrangères et une
   **contrainte métier d'unicité** sur le couple `(student_id, course_id)`.

> Règle d'or : pour chaque fichier de `Student`, cherchez le fichier équivalent pour
> `Course` puis pour `Enrollment`, et adaptez les champs et les règles métier.
> Ne modifiez pas la verticale Student fournie, sauf pour ajouter les liens de navigation
> et les routes des nouveaux écrans.

---

## 1. Rappel de l'architecture

```text
Navigateur (React)
   │  HTTP / JSON
   ▼
Controller  ──►  Service  ──►  Repository  ──►  Entity  ──►  Base H2
   │                │
   │                └── règles métier (unicité, dates, normalisation…)
   └── reçoit des DTO validés (@Valid) et renvoie des DTO
```

Règles à respecter :

- Un **contrôleur** ne contient pas de logique métier : il délègue au service.
- Un **service** ne renvoie jamais une entité JPA : il renvoie un **DTO**.
- Une **entité** n'est jamais exposée directement par l'API.
- Toute erreur métier connue est traduite en **code HTTP** dans
  `GlobalExceptionHandler` (400, 404, 409).
- Le frontend ne manipule que les **types TypeScript** et passe par la couche `api/`.

---

## 2. Fichiers de référence à lire avant de commencer

| Couche | Fichier Student | Ce qu'il faut retenir |
| --- | --- | --- |
| Entité | `backend/.../entity/Student.java` | `@Entity`, `@Id`, `@Column`, validations, constructeurs |
| DTO | `backend/.../dto/StudentDTO.java` | objet exposé, annotations `@NotBlank`, `@Email`… |
| Mapper | `backend/.../mapper/StudentMapper.java` | conversion Entity ↔ DTO |
| Repository | `backend/.../repository/StudentRepository.java` | `JpaRepository` + méthodes dérivées |
| Service | `backend/.../service/StudentService.java` | CRUD, unicité, normalisation, 404 |
| Controller | `backend/.../controller/StudentController.java` | `/api/...`, `@Valid`, codes 201/204 |
| Exceptions | `backend/.../exception/*` | exception métier + handler HTTP |
| Config | `backend/.../config/CorsConfig.java` | autorisation du front Vite |
| Types | `frontend/src/types/index.ts` | interfaces alignées sur le JSON |
| API | `frontend/src/api/studentApi.ts` | appels axios |
| Hook | `frontend/src/hooks/useStudents.ts` | `isLoading`, `error`, `reload` |
| Pages | `frontend/src/pages/Student*.tsx` | liste + formulaire réutilisable |
| Erreurs | `frontend/src/api/axiosClient.ts` | `ApiError`, `fieldErrors`, 409 |

---

# Partie A — Backend `Course`

## A.1 Dictionnaire de données

| Champ | Type | Contraintes |
| --- | --- | --- |
| `id` | `Long` | clé primaire, auto-générée |
| `title` | `String` (100) | obligatoire, non vide |
| `description` | `String` (255) | optionnel |
| `credits` | `Integer` | obligatoire, entre **1 et 30** |

## A.2 Fichiers à créer

```text
backend/src/main/java/com/ecosup/projet/
├── entity/Course.java
├── dto/CourseDTO.java
├── mapper/CourseMapper.java
├── repository/CourseRepository.java
├── service/CourseService.java
└── controller/CourseController.java
```

## A.3 Entité `Course`

Points clés :

- `@Entity` et `@Table(name = "courses")` ;
- `@NotBlank` + `@Size(max = 100)` sur `title` ;
- `@Size(max = 255)` sur `description` (pas de `@NotBlank`) ;
- `@NotNull`, `@Min(1)`, `@Max(30)` sur `credits` ;
- constructeur vide (JPA), constructeur pratique, getters/setters.

Squelette :

```java
@Entity
@Table(name = "courses")
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Le titre est obligatoire")
    @Size(max = 100, message = "Le titre ne doit pas dépasser 100 caractères")
    @Column(nullable = false, length = 100)
    private String title;

    @Size(max = 255, message = "La description ne doit pas dépasser 255 caractères")
    @Column(length = 255)
    private String description;

    @NotNull(message = "Le nombre de crédits est obligatoire")
    @Min(value = 1, message = "Le nombre de crédits doit être au minimum de 1")
    @Max(value = 30, message = "Le nombre de crédits doit être au maximum de 30")
    @Column(nullable = false)
    private Integer credits;

    // constructeurs + getters/setters
}
```

## A.4 Repository

```java
public interface CourseRepository extends JpaRepository<Course, Long> {
}
```

## A.5 DTO + mapper

`CourseDTO` contient `id`, `title`, `description`, `credits` avec les **mêmes validations**
que l'entité. `CourseMapper` propose :

- `toDto(Course course)` ;
- `toEntity(CourseDTO dto)` ;
- `copyToEntity(CourseDTO dto, Course course)` (pour le `PUT`).

## A.6 Service

Mêmes opérations que `StudentService` :

- `findAll()` trié par `title` ;
- `findById(id)` → `ResourceNotFoundException` si absent ;
- `create(dto)` ;
- `update(id, dto)` ;
- `delete(id)`.

Aucune règle d'unicité : deux cours peuvent avoir le même titre.

## A.7 Controller

Base : **`/api/courses`**

| Méthode | URL | Réponse |
| --- | --- | --- |
| `GET` | `/api/courses` | `200` liste |
| `GET` | `/api/courses/{id}` | `200` / `404` |
| `POST` | `/api/courses` | `201` + `Location` |
| `PUT` | `/api/courses/{id}` | `200` / `404` |
| `DELETE` | `/api/courses/{id}` | `204` / `404` |

Ne pas oublier `@Valid` sur les `@RequestBody`.

## A.8 Vérification

- Swagger : <http://localhost:8080/swagger-ui.html> doit lister `CourseController`.
- Console H2 : la table `COURSES` doit apparaître.
- Test Postman / curl : créer, modifier, supprimer un cours.
- Cas d'erreur : `credits = 0` → **400** ; `GET /api/courses/999` → **404**.

---

# Partie B — Backend `Enrollment`

## B.1 Dictionnaire de données

| Champ | Type | Contraintes |
| --- | --- | --- |
| `id` | `Long` | clé primaire, auto-générée |
| `student_id` | `Long` | clé étrangère vers `Student.id`, obligatoire |
| `course_id` | `Long` | clé étrangère vers `Course.id`, obligatoire |
| `enrollment_date` | `LocalDate` | remplie par le service avec `LocalDate.now()` |

**Contrainte métier** : le couple `(student_id, course_id)` est **unique**.
Un étudiant ne peut pas s'inscrire deux fois au même cours.

## B.2 Fichiers à créer

```text
backend/src/main/java/com/ecosup/projet/
├── entity/Enrollment.java
├── dto/EnrollmentDTO.java
├── mapper/EnrollmentMapper.java
├── repository/EnrollmentRepository.java
├── service/EnrollmentService.java
├── controller/EnrollmentController.java
└── exception/DuplicateEnrollmentException.java
```

Et une modification de `GlobalExceptionHandler` + un test
`src/test/java/com/ecosup/projet/service/EnrollmentServiceTest.java`.

## B.3 Entité `Enrollment`

```java
@Entity
@Table(
        name = "enrollments",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_enrollment_student_course",
                columnNames = {"student_id", "course_id"}
        )
)
public class Enrollment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "student_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_enrollment_student")
    )
    private Student student;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "course_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_enrollment_course")
    )
    private Course course;

    @NotNull
    @Column(name = "enrollment_date", nullable = false)
    private LocalDate enrollmentDate;
}
```

> La contrainte `uniqueConstraints` est la **ceinture de sécurité** au niveau base.
> Le service fera aussi la vérification pour renvoyer un message clair et un **409**.

## B.4 DTO

Pour rester simple et conforme au cahier des charges, le DTO expose des **identifiants**,
pas les entités :

```java
public class EnrollmentDTO {
    private Long id;

    @NotNull(message = "L'étudiant est obligatoire")
    private Long studentId;

    @NotNull(message = "Le cours est obligatoire")
    private Long courseId;

    // Rempli par le service, ignoré s'il est envoyé par le client.
    private LocalDate enrollmentDate;

    // getters / setters
}
```

Le mapper transforme :

- `Enrollment` → `EnrollmentDTO` : `student.getId()`, `course.getId()`, date ;
- `EnrollmentDTO` → `Enrollment` : le service charge d'abord `Student` et `Course`
  via leurs repositories, puis affecte les relations.

> **Bonus** : ajoutez `studentFirstName`, `studentLastName`, `courseTitle` dans le DTO
> pour simplifier l'affichage côté React. Le mapper devra alors lire
> `enrollment.getStudent().getFirstName()`, etc.

## B.5 Repository

```java
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {

    boolean existsByStudentIdAndCourseId(Long studentId, Long courseId);

    List<Enrollment> findByStudentId(Long studentId);
}
```

`existsByStudentIdAndCourseId` fonctionne par dérivation : Spring Data traverse
`enrollment.student.id` et `enrollment.course.id`.

## B.6 Service : la méthode `inscrire`

Ordre recommandé :

1. vérifier que l'étudiant existe → sinon **404** ;
2. vérifier que le cours existe → sinon **404** ;
3. vérifier le doublon → sinon **409** ;
4. fixer `enrollmentDate = LocalDate.now()` ;
5. sauvegarder et renvoyer le DTO.

```java
@Transactional
public EnrollmentDTO inscrire(EnrollmentDTO dto) {
    Student student = studentRepository.findById(dto.getStudentId())
            .orElseThrow(() -> new ResourceNotFoundException(
                    "Étudiant introuvable avec l'id " + dto.getStudentId()));

    Course course = courseRepository.findById(dto.getCourseId())
            .orElseThrow(() -> new ResourceNotFoundException(
                    "Cours introuvable avec l'id " + dto.getCourseId()));

    if (enrollmentRepository.existsByStudentIdAndCourseId(student.getId(), course.getId())) {
        throw new DuplicateEnrollmentException(student.getId(), course.getId());
    }

    Enrollment enrollment = new Enrollment();
    enrollment.setStudent(student);
    enrollment.setCourse(course);
    enrollment.setEnrollmentDate(LocalDate.now());

    return EnrollmentMapper.toDto(enrollmentRepository.save(enrollment));
}
```

Autres méthodes :

- `findAll()` → tous les DTO ;
- `findByStudentId(studentId)` → liste filtrée ;
- `delete(id)` → **404** si absent.

## B.7 Exception métier + handler 409

```java
public class DuplicateEnrollmentException extends RuntimeException {
    public DuplicateEnrollmentException(Long studentId, Long courseId) {
        super("Cet étudiant (" + studentId + ") est déjà inscrit à ce cours (" + courseId + ").");
    }
}
```

Dans `GlobalExceptionHandler`, copiez le modèle de `DuplicateEmailException` :

```java
@ExceptionHandler(DuplicateEnrollmentException.class)
public ResponseEntity<ErrorResponse> handleDuplicateEnrollment(
        DuplicateEnrollmentException exception,
        HttpServletRequest request) {

    ErrorResponse body = new ErrorResponse(
            HttpStatus.CONFLICT.value(),
            HttpStatus.CONFLICT.getReasonPhrase(),
            exception.getMessage(),
            request.getRequestURI()
    );
    return ResponseEntity.status(HttpStatus.CONFLICT).body(body);
}
```

Sans ce handler, l'exception remonte en **500** : c'est l'erreur la plus fréquente
dans ce projet.

## B.8 Controller

Base : **`/api/enrollments`**

| Méthode | URL | Réponse |
| --- | --- | --- |
| `GET` | `/api/enrollments` | `200` liste |
| `POST` | `/api/enrollments` | `201` + inscription créée |
| `GET` | `/api/enrollments/student/{studentId}` | `200` liste de l'étudiant |
| `DELETE` | `/api/enrollments/{id}` | `204` / `404` |

Le `POST` reçoit :

```json
{ "studentId": 1, "courseId": 2 }
```

et renvoie :

```json
{ "id": 10, "studentId": 1, "courseId": 2, "enrollmentDate": "2026-12-11" }
```

## B.9 Test unitaire obligatoire

`EnrollmentServiceTest` (JUnit 5 + Mockito) doit couvrir **le cas doublon** :

```java
@Test
void inscrire_shouldThrow_whenStudentAlreadyEnrolled() {
    when(studentRepository.findById(1L)).thenReturn(Optional.of(student));
    when(courseRepository.findById(2L)).thenReturn(Optional.of(course));
    when(enrollmentRepository.existsByStudentIdAndCourseId(1L, 2L)).thenReturn(true);

    EnrollmentDTO dto = new EnrollmentDTO();
    dto.setStudentId(1L);
    dto.setCourseId(2L);

    assertThatThrownBy(() -> enrollmentService.inscrire(dto))
            .isInstanceOf(DuplicateEnrollmentException.class);

    verify(enrollmentRepository, never()).save(any());
}
```

Ajoutez au minimum un second test : deux inscriptions différentes **passent**.

---

# Partie C — Frontend `Course`

## C.1 Types

Dans `frontend/src/types/index.ts` :

```ts
export interface Course {
  id: number;
  title: string;
  description: string | null;
  credits: number;
}

export interface CourseInput {
  title: string;
  description: string | null;
  credits: number;
}
```

## C.2 Couche API

Créer `frontend/src/api/courseApi.ts` sur le modèle de `studentApi.ts` :
`getAll`, `getById`, `create`, `update`, `delete`, sur `/courses`.

## C.3 Pages

- `pages/CourseList.tsx` : tableau `Titre`, `Description`, `Crédits`, actions
  `Modifier` / `Supprimer`, bouton `Nouveau cours`, états `isLoading` / `error`,
  message de succès.
- `pages/CourseForm.tsx` : formulaire création/modification avec React Hook Form :
  - `title` obligatoire, 100 caractères max ;
  - `description` optionnelle, 255 caractères max ;
  - `credits` obligatoire, nombre entre 1 et 30.

Pour un champ numérique avec React Hook Form :

```tsx
{...register("credits", {
  valueAsNumber: true,
  required: "Le nombre de crédits est obligatoire.",
  min: { value: 1, message: "Minimum 1 crédit." },
  max: { value: 30, message: "Maximum 30 crédits." },
})}
```

> Attention : un champ vide avec `valueAsNumber` produit `NaN`. Ajoutez une validation
> ou `setValueAs` si nécessaire.

## C.4 Routes et navigation

Dans `App.tsx`, ajoutez :

```tsx
<Route path="/courses" element={<CourseList />} />
<Route path="/courses/new" element={<CourseForm />} />
<Route path="/courses/:id/edit" element={<CourseForm />} />
```

Dans `NavBar.tsx`, ajoutez le lien `Cours` (les emplacements sont déjà commentés).
La gestion du **400** (messages de validation Spring) est identique à `StudentForm`.

---

# Partie D — Frontend `Enrollment`

## D.1 Types

```ts
export interface Enrollment {
  id: number;
  studentId: number;
  courseId: number;
  enrollmentDate: string;
}

export interface EnrollmentInput {
  studentId: number;
  courseId: number;
}
```

## D.2 Couche API

`frontend/src/api/enrollmentApi.ts` :

- `getAll()` ;
- `create(input)` ;
- `getByStudentId(studentId)` ;
- `delete(id)`.

## D.3 Page `EnrollmentPage.tsx`

Contenu attendu :

1. **Chargement** en parallèle des étudiants, des cours et des inscriptions
   (`Promise.all`), avec `isLoading` et `error`.
2. **Deux listes déroulantes** :
   - `Étudiant` : `student.id`, libellé `nom + prénom` ;
   - `Cours` : `course.id`, libellé `title` (+ crédits).
3. **Bouton Inscrire** désactivé si l'un des deux selects est vide.
4. **Tableau des inscriptions** : date, étudiant, cours, bouton `Supprimer`.
   Pour afficher les noms à partir des `id`, construisez des `Map` :

   ```ts
   const studentsById = new Map(students.map((s) => [s.id, s]));
   const coursesById = new Map(courses.map((c) => [c.id, c]));
   ```

5. **Après un POST réussi** : recharger la liste, vider les selects, afficher un succès.
6. **Gestion du 409** : afficher exactement

   > « Cet étudiant est déjà inscrit à ce cours. »

   Le message du backend est déjà explicite ; vous pouvez l'afficher tel quel
   ou le remplacer par ce libellé.

7. **Gestion du 400** : afficher le message global et, si possible, les `fieldErrors`.
8. **Suppression** avec confirmation, puis rechargement.

Rendu attendu pour le doublon :

![Message 409 sur un doublon](docs/student-409.png)

## D.4 Routes et navigation

```tsx
<Route path="/enrollments" element={<EnrollmentPage />} />
```

Ajoutez le lien `Inscriptions` dans la barre de navigation.

---

## 3. Contrats d'API attendus (récapitulatif)

| Méthode | URL | Corps | Succès | Erreurs |
| --- | --- | --- | --- | --- |
| `GET` | `/api/courses` | — | `200` | — |
| `GET` | `/api/courses/{id}` | — | `200` | `404` |
| `POST` | `/api/courses` | `CourseDTO` | `201` | `400` |
| `PUT` | `/api/courses/{id}` | `CourseDTO` | `200` | `400`, `404` |
| `DELETE` | `/api/courses/{id}` | — | `204` | `404` |
| `GET` | `/api/enrollments` | — | `200` | — |
| `POST` | `/api/enrollments` | `{ studentId, courseId }` | `201` | `400`, `404`, **`409`** |
| `GET` | `/api/enrollments/student/{id}` | — | `200` | — |
| `DELETE` | `/api/enrollments/{id}` | — | `204` | `404` |

---

## 4. Scénario de recette (à exécuter avant de rendre)

### 4.1 Avec curl / Postman

```bash
# 1. Créer un cours
curl -X POST http://localhost:8080/api/courses \
  -H "Content-Type: application/json" \
  -d '{"title":"Java Spring Boot","description":"API REST et JPA","credits":6}'

# 2. Créer un deuxième cours
curl -X POST http://localhost:8080/api/courses \
  -H "Content-Type: application/json" \
  -d '{"title":"React TypeScript","description":"Frontend moderne","credits":4}'

# 3. Inscrire l'étudiant 1 au cours 1  -> 201
curl -X POST http://localhost:8080/api/enrollments \
  -H "Content-Type: application/json" \
  -d '{"studentId":1,"courseId":1}'

# 4. Refaire la même inscription -> 409
curl -X POST http://localhost:8080/api/enrollments \
  -H "Content-Type: application/json" \
  -d '{"studentId":1,"courseId":1}'

# 5. Cours invalide (credits = 0) -> 400
curl -X POST http://localhost:8080/api/courses \
  -H "Content-Type: application/json" \
  -d '{"title":"Invalide","credits":0}'

# 6. Inscription avec un cours inexistant -> 404
curl -X POST http://localhost:8080/api/enrollments \
  -H "Content-Type: application/json" \
  -d '{"studentId":1,"courseId":999}'

# 7. Inscriptions de l'étudiant 1 -> 200
curl http://localhost:8080/api/enrollments/student/1
```

### 4.2 Dans le navigateur

- [ ] Créer un cours, le modifier, le supprimer.
- [ ] Créer une inscription : elle apparaît dans le tableau avec la date du jour.
- [ ] Tenter le doublon : message clair, **aucune** inscription en double.
- [ ] Supprimer une inscription.
- [ ] Vérifier la console : aucune erreur CORS.
- [ ] Vérifier Swagger : tous les endpoints sont documentés.
- [ ] `mvn test` passe, y compris `EnrollmentServiceTest`.
- [ ] `npm run build` passe sans erreur TypeScript.

---

## 5. Pièges fréquents

| Piège | Symptôme | Solution |
| --- | --- | --- |
| `@Valid` oublié | les champs invalides passent | ajouter `@Valid` sur le `@RequestBody` |
| Exception non gérée | doublon → **500** | handler `@ExceptionHandler` → **409** |
| Boucle JSON | `StackOverflowError` / JSON infini | ne pas exposer les entités, ou `@JsonIgnore` sur les collections inverses |
| `LazyInitializationException` | erreur au moment du mapping | mapper **dans** le service transactionnel, utiliser des DTO |
| Contrainte d'unicité absente | doublons possibles en concurrence | `@Table(uniqueConstraints = ...)` **et** vérification service |
| Date au mauvais format | **400** « Corps de requête invalide » | envoyer `AAAA-MM-JJ` (`input type="date"` le fait) |
| CORS | requêtes bloquées dans le navigateur | l'origine exacte doit être dans `app.cors.allowed-origins` (5173 ≠ 5174) |
| `credits` vide | `NaN` côté React | validation `valueAsNumber` / `setValueAs` |
| Suppression d'un étudiant inscrit | **409** contrainte de clé étrangère | supprimer d'abord ses inscriptions, ou décider d'un `cascade` |
| `POST` au lieu de `PUT` | doublons / mauvais id | `POST` = création, `PUT /{id}` = modification |
| `javax.*` | compilation impossible | Spring Boot 3 utilise `jakarta.*` |

---

## 6. Checklist de rendu

### Backend

- [ ] `Course` : entité, DTO, mapper, repository, service, controller.
- [ ] `Enrollment` : entité avec `@ManyToOne` et contrainte `(student_id, course_id)`.
- [ ] `EnrollmentService.inscrire()` : 404 si étudiant/cours inconnu, 409 si doublon,
      date = `LocalDate.now()`.
- [ ] `DuplicateEnrollmentException` + handler **409**.
- [ ] Swagger liste `/api/courses` et `/api/enrollments`.
- [ ] `EnrollmentServiceTest` passe.

### Frontend

- [ ] `courseApi.ts`, `CourseList.tsx`, `CourseForm.tsx`.
- [ ] `enrollmentApi.ts`, `EnrollmentPage.tsx`.
- [ ] Routes et liens de navigation ajoutés.
- [ ] États `isLoading` / `error` sur chaque page.
- [ ] Message **409** spécifique pour le doublon.
- [ ] Messages **400** affichés.
- [ ] `npm run build` sans erreur.

### Qualité

- [ ] Aucune erreur CORS dans la console.
- [ ] Code formaté, noms cohérents avec la référence.
- [ ] Dépôt Git avec des commits par étape (entités, repositories, services,
      controllers, frontend).

---

## 7. Barème indicatif (sur 20)

| Élément | Points |
| --- | --- |
| Backend Course (CRUD + validation) | 4 |
| Backend Enrollment (relations + unicité + date) | 5 |
| Gestion des erreurs 400 / 404 / 409 | 2 |
| Tests (`EnrollmentServiceTest`) | 2 |
| Frontend Course (liste + formulaire) | 3 |
| Frontend Enrollment (selects, tableau, 409) | 3 |
| Qualité, CORS, Swagger, Git | 1 |

---

## 8. Pour réviser

- Injection de dépendances : Cours 1 et 2 (`new` vs `@Service` / constructeur).
- JPA : `@Entity`, `@Id`, `@GeneratedValue`, `@ManyToOne`, `@JoinColumn`.
- Validation : `@NotBlank`, `@NotNull`, `@Size`, `@Min`, `@Max`, `@Past`, `@Email`.
- HTTP : `200`, `201`, `204`, `400`, `404`, `409`.
- React : `useState`, `useEffect`, `react-hook-form`, `axios`, `react-router-dom`.

Bon courage — et gardez `Student` sous les yeux : tout ce dont vous avez besoin y est déjà.
