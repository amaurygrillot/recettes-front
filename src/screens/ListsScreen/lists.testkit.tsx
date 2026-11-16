import { screen } from '@testing-library/react'
import { Outlet, useLocation, useParams } from 'react-router'
import { wantsTitleFocus } from '../../app/focusTitle'
import { RootLayout } from '../../app/RootLayout'
import { renderRoutes } from '../../test/renderRoutes'
import { ListsScreen } from './ListsScreen'

/** The page of a list, as a placeholder that says which list it is and whether it was asked to start on its title. */
function OpenedList() {
  const { id } = useParams()
  const focusTitle = wantsTitleFocus(useLocation().state)
  return (
    <p>
      Liste ouverte {id}
      {focusTitle ? ', sur son titre' : ''}
    </p>
  )
}

/** « Mes listes » under the real layout of the app, with the pages it leads to as placeholders. */
export function renderLists(path: string) {
  return renderRoutes(
    [
      {
        element: <RootLayout />,
        children: [
          {
            element: <Outlet />,
            children: [
              { path: '/mes-listes', element: <ListsScreen /> },
              { path: '/mes-listes/:id', element: <OpenedList /> },
              { path: '/mes-recettes', element: <p>Page Mes recettes</p> },
              { path: '/', element: <p>Page d’accueil</p> },
            ],
          },
        ],
      },
    ],
    path,
  )
}

/** The screen has loaded its lists. */
export async function findTile(name: RegExp | string) {
  return screen.findByRole('link', { name })
}
