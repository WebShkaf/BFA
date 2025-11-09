import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import IntroVideo from './pages/IntroVideo';
import Auth from './pages/Auth';
import Profile from './pages/Profile';
import CourseList from './pages/CourseList';
import CreateCourse from './pages/CreateCourse';
import CoursePage from './pages/CoursePage';
import TheoryBlock from './pages/TheoryBlock';
import PracticeBlocks from './pages/PracticeBlocks';
import PracticeAssembly from './pages/PracticeAssembly';
import CourseComplete from './pages/CourseComplete';
import CursorTrail from './components/CursorTrail';
 // Добавь импорт

export default function App() {
  return (
    <BrowserRouter>
      <Header />
      <CursorTrail />
      <Routes>
        <Route path="/" element={<IntroVideo />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/courses" element={<CourseList />} />
        <Route path="/courses/create" element={<CreateCourse />} />
        <Route path="/course/:id" element={<CoursePage />} />
        <Route path="/course/:id/theory/:blockId" element={<TheoryBlock />} />
        <Route path="/course/:id/practice/assembly" element={<PracticeAssembly />} />
        <Route path="/course/:id/practice/blocks" element={<PracticeBlocks />} />
        <Route path="/course/:id/complete" element={<CourseComplete />} />
        
      </Routes>
    </BrowserRouter>
  );
}