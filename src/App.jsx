import { Navigate, Route, Routes } from "react-router-dom";
import Results from "./pages/Results";
import Upload from "./pages/Upload";

function App() {
  return (
    <Routes>
      <Route element={<Upload />} path="/" />
      <Route element={<Results />} path="/results" />
      <Route element={<Navigate replace to="/" />} path="*" />
    </Routes>
  );
}

export default App;
