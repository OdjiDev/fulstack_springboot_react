import { Navigate, Route, Routes } from "react-router-dom";
import { NavBar } from "./components/NavBar";
import NotFound from "./pages/NotFound";
import StudentForm from "./pages/StudentForm";
import StudentList from "./pages/StudentList";

export default function App() {
  return (
    <div className="app">
      <NavBar />

      <main className="container">
        <Routes>
          <Route path="/" element={<Navigate to="/students" replace />} />
          <Route path="/students" element={<StudentList />} />
          <Route path="/students/new" element={<StudentForm />} />
          <Route path="/students/:id/edit" element={<StudentForm />} />

          {/*
            TODO étudiants (GUIDE-ETUDIANT.md, parties C et D) :
            <Route path="/courses" element={<CourseList />} />
            <Route path="/courses/new" element={<CourseForm />} />
            <Route path="/courses/:id/edit" element={<CourseForm />} />
            <Route path="/enrollments" element={<EnrollmentPage />} />
          */}

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="footer">
        <p>
          Solution de r&eacute;f&eacute;rence &middot; verticale Student.
          &Agrave; vous de jouer pour Course et Enrollment&nbsp;!
        </p>
      </footer>
    </div>
  );
}
