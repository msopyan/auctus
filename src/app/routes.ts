import { lazy } from "react";
import { createBrowserRouter } from "react-router";
import Layout from "./Layout";
import Home from "./pages/Home";

const About = lazy(() => import("./pages/About"));
const Archive = lazy(() => import("./pages/Archive"));
const ArchiveDetail = lazy(() => import("./pages/ArchiveDetail"));
const Journal = lazy(() => import("./pages/Journal"));
const JournalDetail = lazy(() => import("./pages/JournalDetail"));
const Engines = lazy(() => import("./pages/Engines"));
const Contact = lazy(() => import("./pages/Contact"));
const NotFound = lazy(() => import("./pages/NotFound"));

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: "engines", Component: Engines },
      { path: "archive", Component: Archive },
      { path: "archive/:slug", Component: ArchiveDetail },
      { path: "journal", Component: Journal },
      { path: "journal/:slug", Component: JournalDetail },
      { path: "about", Component: About },
      { path: "contact", Component: Contact },
      { path: "*", Component: NotFound },
    ],
  },
]);
