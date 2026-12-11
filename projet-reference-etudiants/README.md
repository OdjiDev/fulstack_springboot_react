# Projet fullstack — Solution de référence « Student »

Ce dossier est le **livrable de référence** du projet *Gestion des étudiants et inscriptions*.
Il contient la verticale **Student** entièrement terminée (backend Spring Boot + frontend React/TypeScript).

> **Objectif pédagogique** : les étudiants doivent reproduire cette architecture pour développer
> eux-mêmes les verticales **Course** puis **Enrollment**. Le guide pas-à-pas se trouve dans
> [`GUIDE-ETUDIANT.md`](GUIDE-ETUDIANT.md).

---

## Aperçu

![Liste des étudiants](docs/students-list.png)

---

## Périmètre volontairement limité

| Fonctionnalité | État |
| --- | --- |
| Backend `Student` : entité, DTO, mapper, repository, service, controller | ✅ Fourni |
| Validation, erreurs 400 / 404 / 409, CORS, Swagger | ✅ Fourni |
| Frontend `Student` : liste, création, modification, suppression | ✅ Fourni |
| Tests unitaires `StudentService` | ✅ Fournis |
| Backend `Course` + `Enrollment` | ❌ **À réaliser par les étudiants** |
| Frontend `Course` + `Enrollment` | ❌ **À réaliser par les étudiants** |

Le code contient des commentaires `TODO étudiants` aux endroits où brancher les nouvelles
fonctionnalités (routes, liens de navigation, types, etc.).

---

## Stack technique

- **Backend** : Java 17, Spring Boot 3.2.5, Spring Web, Spring Data JPA, Validation, H2, SpringDoc OpenAPI 2.5
- **Frontend** : React 18, TypeScript, Vite 5, React Router 6, Axios, React Hook Form
- **Base** : H2 en fichier local (`backend/data/projetdb.mv.db`) pour le développement

---

## Arborescence

```text
projet-reference/
├── backend/
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/ecosup/projet/
│       │   ├── ProjetReferenceApplication.java
│       │   ├── config/
│       │   │   ├── CorsConfig.java
│       │   │   └── DataInitializer.java
│       │   ├── controller/StudentController.java
│       │   ├── dto/StudentDTO.java
│       │   ├── entity/Student.java
│       │   ├── exception/
│       │   │   ├── DuplicateEmailException.java
│       │   │   ├── ErrorResponse.java
│       │   │   ├── GlobalExceptionHandler.java
│       │   │   └── ResourceNotFoundException.java
│       │   ├── mapper/StudentMapper.java
│       │   ├── repository/StudentRepository.java
│       │   └── service/StudentService.java
│       ├── main/resources/application.properties
│       └── test/java/com/ecosup/projet/service/StudentServiceTest.java
├── frontend/
│   ├── .env / .env.example
│   └── src/
│       ├── api/
│       │   ├── axiosClient.ts
│       │   └── studentApi.ts
│       ├── components/
│       │   ├── Alert.tsx
│       │   └── NavBar.tsx
│       ├── hooks/useStudents.ts
│       ├── pages/
│       │   ├── NotFound.tsx
│       │   ├── StudentForm.tsx
│       │   └── StudentList.tsx
│       ├── types/index.ts
│       ├── utils/date.ts
│       ├── App.tsx
│       ├── index.css
│       └── main.tsx
├── docs/                    # captures d'écran
├── GUIDE-ETUDIANT.md        # consignes pour Course et Enrollment
└── README.md
```

---

## Démarrage rapide

### Pré-requis

- JDK 17 ou supérieur
- Maven 3.9+
- Node.js 18+ et npm

### 1. Backend

```bash
cd backend
mvn spring-boot:run
```

Le backend démarre sur **<http://localhost:8080>**.

Au premier démarrage, trois étudiants de démonstration sont insérés automatiquement.

### 2. Frontend

Dans un second terminal :

```bash
cd frontend
npm install
npm run dev
```

Le frontend démarre sur **<http://localhost:5173>**.

Le fichier `frontend/.env` contient :

```properties
VITE_API_URL=http://localhost:8080/api
```

> Si le port 8080 est déjà occupé, changez `server.port` dans
> `backend/src/main/resources/application.properties`, puis adaptez `VITE_API_URL`
> dans `frontend/.env`.

### 3. URLs utiles

| Service | URL |
| --- | --- |
| Application React | <http://localhost:5173> |
| API REST | <http://localhost:8080/api/students> |
| Swagger UI | <http://localhost:8080/swagger-ui.html> |
| Console H2 | <http://localhost:8080/h2-console> |

Pour la console H2 :

- **JDBC URL** : `jdbc:h2:file:./data/projetdb`
- **User Name** : `sa`
- **Password** : *(vide)*

---

## API Student

| Méthode | URL | Succès | Erreurs |
| --- | --- | --- | --- |
| `GET` | `/api/students` | `200` liste triée par nom | — |
| `GET` | `/api/students/{id}` | `200` | `404` si inconnu |
| `POST` | `/api/students` | `201` + étudiant créé | `400` validation, `409` email déjà utilisé |
| `PUT` | `/api/students/{id}` | `200` | `400`, `404`, `409` |
| `DELETE` | `/api/students/{id}` | `204` | `404` |

### Exemple de création

```bash
curl -X POST http://localhost:8080/api/students \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Alice",
    "lastName": "Dupont",
    "email": "alice.dupont@ecosup.fr",
    "birthDate": "2002-04-12"
  }'
```

Réponse `201` :

```json
{
  "id": 1,
  "firstName": "Alice",
  "lastName": "Dupont",
  "email": "alice.dupont@ecosup.fr",
  "birthDate": "2002-04-12"
}
```

### Format des erreurs

Toutes les erreurs utilisent le même JSON :

```json
{
  "timestamp": "2026-12-11T10:15:30",
  "status": 400,
  "error": "Bad Request",
  "message": "Certains champs sont invalides",
  "path": "/api/students",
  "fieldErrors": {
    "email": "Le format de l'email est invalide",
    "birthDate": "La date de naissance doit être dans le passé"
  }
}
```

- `404` : ressource inexistante (`ResourceNotFoundException`)
- `409` : email déjà utilisé (`DuplicateEmailException`)
- `400` : champs invalides (`MethodArgumentNotValidException`) avec `fieldErrors`

---

## Ce que la référence illustre

- Injection de dépendances par constructeur (pas de `new` dans les contrôleurs)
- Entité JPA avec contraintes (`@Column`, `@Email`, `@Past`, contrainte d'unicité)
- DTO + mapper pour ne pas exposer directement les entités
- Service transactionnel portant les règles métier (email en minuscules, unicité)
- Gestion centralisée des erreurs avec `@RestControllerAdvice`
- Configuration CORS globale pour Vite
- Documentation OpenAPI / Swagger
- Seed de données au démarrage
- Tests unitaires JUnit 5 + Mockito
- Frontend : client Axios avec intercepteur, types TypeScript, hook de chargement,
  formulaires React Hook Form, messages 400/409, états `isLoading` / `error`
- Parcours complet testé de bout en bout (liste, création, doublon, modification, suppression)

---

## Tests

### Backend

```bash
cd backend
mvn test
```

4 tests unitaires couvrent :

- le rejet d'un email déjà utilisé ;
- la normalisation de l'email en minuscules ;
- le `404` quand un étudiant n'existe pas ;
- la modification avec un email inchangé (pas de faux doublon).

### Frontend

```bash
cd frontend
npm run build
```

La commande vérifie le TypeScript puis produit le dossier `dist/`.

### Recette manuelle rapide

1. Ouvrir <http://localhost:5173> : 3 étudiants s'affichent.
2. Cliquer sur **Nouvel étudiant**, valider à vide : les messages de champ apparaissent.
3. Créer un étudiant : retour à la liste avec message de succès.
4. Recréer le même email : message **409** « Un étudiant utilise déjà l'email… ».
5. Modifier puis supprimer l'étudiant.
6. Vérifier la console du navigateur : aucune erreur CORS.

---

## Réinitialiser la base

Arrêter le backend puis supprimer le dossier :

```text
backend/data/
```

Au prochain démarrage, le schéma et les 3 étudiants de démonstration sont recréés.

---

## Pour aller plus loin (partie étudiants)

Le document [`GUIDE-ETUDIANT.md`](GUIDE-ETUDIANT.md) décrit :

- les fichiers exacts à créer pour `Course` et `Enrollment` ;
- les règles métier attendues (crédits entre 1 et 30, couple étudiant/cours unique,
  date d'inscription automatique) ;
- les contrats d'API ;
- les écrans React à ajouter ;
- les pièges fréquents (boucles JSON, CORS, 409 vs 500, lazy loading…) ;
- la checklist de recette et la grille d'évaluation.

Bon développement !
