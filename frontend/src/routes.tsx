import { createElement, lazy, type ComponentType } from 'react'
import { Navigate, type RouteObject } from 'react-router-dom'
import App from './App'
import LibraryPage from './pages/LibraryPage'
import PlayPage from './pages/PlayPage'
import ViewerPage from './pages/ViewerPage'
import ExplorePage from './pages/ExplorePage'
import ChangelogPage from './pages/ChangelogPage'
import QipuResourcesPage from './pages/QipuResourcesPage'
import RouteError, { RouteErrorView } from './components/RouteError'

const page = (load: () => Promise<{ default: ComponentType }>) => createElement(lazy(load))

// Every page sits under one pathless route whose errorElement keeps the header and nav on screen when a page
// throws; the root errorElement covers App itself. Unknown paths get the friendly not-found view, never
// React Router's developer screen.
export const routes: RouteObject[] = [
  // The old browser-engine lab ran a non-chess engine; it is hidden until a chess engine replaces it.
  { path: '/engine-lab', element: <Navigate to="/" replace /> },
  {
    path: '/',
    element: <App />,
    errorElement: <RouteError standalone />,
    children: [
      {
        errorElement: <RouteError />,
        children: [
          { index: true, element: <LibraryPage /> },
          { path: 'course', element: page(() => import('./pages/CurriculumPage')) },
          { path: 'course/foundation', element: page(() => import('./pages/FoundationCoursePage')) },
          { path: 'course/mates', element: page(() => import('./pages/MatesCoursePage')) },
          { path: 'course/tactics', element: page(() => import('./pages/TacticsCoursePage')) },
          { path: 'course/opening', element: page(() => import('./pages/OpeningCoursePage')) },
          { path: 'course/middlegame', element: page(() => import('./pages/MiddlegameCoursePage')) },
          { path: 'course/middlegame-plans', element: page(() => import('./pages/MiddlegamePlansCoursePage')) },
          { path: 'course/endgames', element: page(() => import('./pages/EndgamesCoursePage')) },
          { path: 'course/practice', element: page(() => import('./pages/PracticeCoursePage')) },
          { path: 'play', element: <PlayPage /> },
          { path: 'games/:id', element: <ViewerPage /> },
          { path: 'explore', element: <ExplorePage /> },
          { path: 'explore/:id', element: <ExplorePage /> },
          { path: 'qipu-resources', element: <QipuResourcesPage /> },
          { path: 'changelog', element: <ChangelogPage /> },
          { path: '*', element: <RouteErrorView kind="notFound" /> },
        ],
      },
    ],
  },
]
