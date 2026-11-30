import { Routes, Route, Navigate } from "react-router-dom";
import { PromptScreen } from "./components/PromptScreen";

import NotFound from "./pages/NotFound";

//default to prompt
const Router = () => {
  return (
    <Routes>
      <Route path="/" element={<PromptScreen />} />
      <Route path="*" element={<Navigate to="/not-found" />} />
      <Route path="/not-found" element={<NotFound />} />
    </Routes>
  );
};

export default Router;
