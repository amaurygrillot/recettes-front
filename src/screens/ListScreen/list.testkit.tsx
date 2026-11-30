import { screen } from '@testing-library/react'
import { Outlet, useLocation } from 'react-router'
import { wantsTitleFocus } from '../../app/focusTitle'
import { RootLayout } from '../../app/RootLayout'
import { renderRoutes } from '../../test/renderRoutes'
import { ListScreen } from './ListScreen'

function MesListes() {
  return <p>Page Mes listes{wantsTitleFocus(useLocation().state) ? ', sur son titre' : ''}</p>
}

/** The page of a list in the app's frame (session dialog, notifications, search overlay). */
export function renderList(path = '/mes-listes/l-noel') {
  return renderRoutes(
    [
      {
        element: <RootLayout />,
        children: [
          {
            element: <Outlet />,
            children: [
              { path: '/mes-listes/:id', element: <ListScreen /> },
              { path: '/mes-listes', element: <MesListes /> },
              { path: '/', element: <p>Page d’accueil</p> },
              { path: '/connexion', element: <p>Page de connexion</p> },
            ],
          },
        ],
      },
    ],
    path,
  )
}

/** The card of a recipe of the list, once it is on the page. */
export function findCard(title: string) {
  return screen.findByRole('link', { name: title })
}
