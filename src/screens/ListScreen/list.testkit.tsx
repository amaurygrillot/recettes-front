import { screen } from '@testing-library/react'
import { Outlet, useLocation, type InitialEntry } from 'react-router'
import {
  CreateButtonModeContext,
  DEFAULT_CREATE_BUTTON_MODE,
  type CreateButtonMode,
} from '../../app/createButtonMode'
import { wantsTitleFocus } from '../../app/focusTitle'
import { RootLayout } from '../../app/RootLayout'
import { renderRoutes } from '../../test/renderRoutes'
import { ListScreen } from './ListScreen'

function MesListes() {
  return <p>Page Mes listes{wantsTitleFocus(useLocation().state) ? ', sur son titre' : ''}</p>
}

/**
 * The page of a list in the app's frame (session dialog, notifications, search overlay), with what it last
 * asked of the shell's « + ».
 */
export function renderList(path: InitialEntry = '/mes-listes/l-noel') {
  const createButton: { mode: CreateButtonMode } = { mode: DEFAULT_CREATE_BUTTON_MODE }
  const changeMode = (mode: CreateButtonMode) => {
    createButton.mode = mode
  }
  const rendered = renderRoutes(
    [
      {
        element: <RootLayout />,
        children: [
          {
            element: (
              <CreateButtonModeContext value={changeMode}>
                <Outlet />
              </CreateButtonModeContext>
            ),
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
  return { ...rendered, createButton }
}

/** The card of a recipe of the list, once it is on the page. */
export function findCard(title: string) {
  return screen.findByRole('link', { name: title })
}
