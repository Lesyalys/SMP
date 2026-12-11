// src/App.tsx
import {
  HashRouter,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { Toaster } from "./components/Toaster.tsx";
import MenuScreen from "./screens/Home";
import CallCardScreen from "./screens/CallCardScreen";
import ConsultantScreen from "./screens/ConsultantScreen";
import MkbDirectoryScreen from "./screens/MkbDirectory.tsx";
import MkbEditorScreen from "./screens/MkbEditorScreen.tsx";
import AtxDirectoryScreen from "./screens/AtxDirectoryScreen.tsx";
import AssistantScreen from "./screens/AssistantScreen.tsx";
import type { Icd10Item } from "./types/db.ts";

function CallCardRoute() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state ?? {}) as {
    initialSelected?: Icd10Item | null;
  };
  return (
    <CallCardScreen
      onBack={() => navigate(-1)}
      initialSelected={state.initialSelected ?? null}
    />
  );
}

function MkbEditorRoute() {
  const navigate = useNavigate();
  return (
    <MkbEditorScreen
      onBack={() => navigate("/mkb")}
      onOpenCallCard={(item) =>
        navigate("/call", { state: { initialSelected: item } })
      }
    />
  );
}

function AtxDirectoryRoute() {
  const navigate = useNavigate();
  return <AtxDirectoryScreen onBack={() => navigate("/")} />;
}

function AssistantRoute() {
  const navigate = useNavigate();
  return <AssistantScreen onBack={() => navigate("/")} />;
}

export default function App() {
  return (
    <HashRouter>
      <Toaster>
        <Routes>
          <Route path="/" element={<MenuScreen />} />
          <Route path="/call" element={<CallCardRoute />} />
          <Route path="/mkb" element={<MkbDirectoryScreen />} />
          <Route path="/mkb/editor" element={<MkbEditorRoute />} />
          <Route path="/medications" element={<AtxDirectoryRoute />} />
          <Route path="/assistant" element={<AssistantRoute />} />
          <Route
            path="/consultant"
            element={
              <ConsultantScreen
                onBack={() => window.history.back()}
                onOpenCard={() => {
                  window.history.back();
                }}
              />
            }
          />
        </Routes>
      </Toaster>
    </HashRouter>
  );
}
