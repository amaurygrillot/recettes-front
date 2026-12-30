import { type RouteObject } from 'react-router'
import { AccountScreen } from '../screens/AccountScreen/AccountScreen'
import { HomeScreen } from '../screens/HomeScreen/HomeScreen'
import { ListScreen } from '../screens/ListScreen/ListScreen'
import { ListsScreen } from '../screens/ListsScreen/ListsScreen'
import { RecipeScreen } from '../screens/RecipeScreen/RecipeScreen'
import { MyRecipesScreen } from '../screens/SearchScreen/MyRecipesScreen'
import { SearchScreen } from '../screens/SearchScreen/SearchScreen'
import { NotFoundScreen } from '../screens/NotFoundScreen/NotFoundScreen'
import { AppShell } from './AppShell'
import { paths, ROUTE_PATTERNS } from './paths'
import { requireMember } from './requireMember'
import { RootFallback } from './RootFallback'
import { RootLayout } from './RootLayout'
import { RouteError } from './RouteError'

// Only exists in development: `import.meta.env.DEV` is a build-time constant, so the dynamic
// import below (and the whole screen) is left out of the production bundle.
const styleguideRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: '/styleguide',
        lazy: async () => {
          const { StyleguideScreen } = await import('../screens/StyleguideScreen/StyleguideScreen')
          return { Component: StyleguideScreen }
        },
      },
    ]
  : []

// Pages with the navigation around them.
const pagesWithNavigation: RouteObject[] = [
  { index: true, element: <HomeScreen /> },
  { path: paths.search, element: <SearchScreen /> },
  { path: ROUTE_PATTERNS.recipe, element: <RecipeScreen /> },
  {
    loader: requireMember,
    children: [
      { path: paths.myRecipes, element: <MyRecipesScreen /> },
      { path: paths.myLists, element: <ListsScreen /> },
      { path: ROUTE_PATTERNS.list, element: <ListScreen /> },
      { path: paths.account, element: <AccountScreen /> },
      {
        path: paths.twoFactor,
        lazy: async () => {
          const { TwoFactorScreen } = await import('../screens/TwoFactorScreen/TwoFactorScreen')
          return { Component: TwoFactorScreen }
        },
      },
    ],
  },
  {
    path: paths.privacy,
    lazy: async () => {
      const { PrivacyScreen } = await import('../screens/PrivacyScreen/PrivacyScreen')
      return { Component: PrivacyScreen }
    },
  },
  {
    path: paths.legalNotice,
    lazy: async () => {
      const { LegalNoticeScreen } = await import('../screens/LegalNoticeScreen/LegalNoticeScreen')
      return { Component: LegalNoticeScreen }
    },
  },
  { path: '*', element: <NotFoundScreen /> },
]

// Its pages are a chunk of their own: most people never open them. `AdminFrame` answers whoever may not.
const administration: RouteObject = {
  path: paths.admin,
  lazy: async () => {
    const { AdminFrame } = await import('./admin/AdminFrame')
    return { Component: AdminFrame }
  },
  children: [
    {
      errorElement: <RouteError />,
      children: [
        {
          index: true,
          lazy: async () => {
            const { AdminDashboardScreen } =
              await import('../screens/AdminDashboardScreen/AdminDashboardScreen')
            return { Component: AdminDashboardScreen }
          },
        },
        {
          path: paths.adminVisits,
          lazy: async () => {
            const { AdminVisitsScreen } =
              await import('../screens/AdminVisitsScreen/AdminVisitsScreen')
            return { Component: AdminVisitsScreen }
          },
        },
        {
          path: paths.adminRecipeVisitsPattern,
          lazy: async () => {
            const { AdminRecipeVisitsScreen } =
              await import('../screens/AdminRecipeVisitsScreen/AdminRecipeVisitsScreen')
            return { Component: AdminRecipeVisitsScreen }
          },
        },
        {
          path: paths.adminRegistrations,
          lazy: async () => {
            const { AdminRegistrationsScreen } =
              await import('../screens/AdminRegistrationsScreen/AdminRegistrationsScreen')
            return { Component: AdminRegistrationsScreen }
          },
        },
        {
          path: paths.adminMembers,
          lazy: async () => {
            const { AdminMembersScreen } =
              await import('../screens/AdminMembersScreen/AdminMembersScreen')
            return { Component: AdminMembersScreen }
          },
        },
        {
          path: paths.adminNaming,
          lazy: async () => {
            const { NameAdminScreen } =
              await import('../screens/AdminMembersScreen/NameAdminScreen')
            return { Component: NameAdminScreen }
          },
        },
        {
          path: paths.adminMemberPattern,
          lazy: async () => {
            const { AdminMemberScreen } =
              await import('../screens/AdminMemberScreen/AdminMemberScreen')
            return { Component: AdminMemberScreen }
          },
        },
        {
          path: paths.adminRecipes,
          lazy: async () => {
            const { AdminRecipesScreen } =
              await import('../screens/AdminRecipesScreen/AdminRecipesScreen')
            return { Component: AdminRecipesScreen }
          },
        },
        {
          path: paths.adminRecipePattern,
          lazy: async () => {
            const { AdminRecipeScreen } =
              await import('../screens/AdminRecipeScreen/AdminRecipeScreen')
            return { Component: AdminRecipeScreen }
          },
        },
        {
          path: paths.adminCategories,
          lazy: async () => {
            const { AdminVocabularyScreen } =
              await import('../screens/AdminVocabularyScreen/AdminVocabularyScreen')
            return { element: <AdminVocabularyScreen key="categories" kind="categories" /> }
          },
        },
        {
          path: paths.adminTags,
          lazy: async () => {
            const { AdminVocabularyScreen } =
              await import('../screens/AdminVocabularyScreen/AdminVocabularyScreen')
            return { element: <AdminVocabularyScreen key="tags" kind="tags" /> }
          },
        },
        {
          path: paths.adminUnits,
          lazy: async () => {
            const { AdminVocabularyScreen } =
              await import('../screens/AdminVocabularyScreen/AdminVocabularyScreen')
            return { element: <AdminVocabularyScreen key="units" kind="units" /> }
          },
        },
        {
          path: paths.adminActions,
          lazy: async () => {
            const { AdminActionsScreen } =
              await import('../screens/AdminActionsScreen/AdminActionsScreen')
            return { Component: AdminActionsScreen }
          },
        },
        {
          path: paths.adminMore,
          lazy: async () => {
            const { AdminMoreScreen } = await import('../screens/AdminMoreScreen/AdminMoreScreen')
            return { Component: AdminMoreScreen }
          },
        },
        { path: '*', element: <NotFoundScreen /> },
      ],
    },
  ],
}

const lazyRecipeEditor: NonNullable<RouteObject['lazy']> = async () => {
  const { RecipeEditorScreen } = await import('../screens/RecipeEditorScreen/RecipeEditorScreen')
  return { Component: RecipeEditorScreen }
}

// Full-screen tasks: no navigation, the screen has the whole page.
const fullScreenPages: RouteObject[] = [
  {
    path: paths.login,
    lazy: async () => {
      const { LoginScreen } = await import('../screens/LoginScreen/LoginScreen')
      return { Component: LoginScreen }
    },
  },
  {
    path: paths.register,
    lazy: async () => {
      const { RegisterScreen } = await import('../screens/RegisterScreen/RegisterScreen')
      return { Component: RegisterScreen }
    },
  },
  {
    path: paths.forgotPassword,
    lazy: async () => {
      const { ForgotPasswordScreen } =
        await import('../screens/ForgotPasswordScreen/ForgotPasswordScreen')
      return { Component: ForgotPasswordScreen }
    },
  },
  {
    path: paths.resetPassword,
    lazy: async () => {
      const { ResetPasswordScreen } =
        await import('../screens/ResetPasswordScreen/ResetPasswordScreen')
      return { Component: ResetPasswordScreen }
    },
  },
  {
    path: ROUTE_PATTERNS.cooking,
    lazy: async () => {
      const { CookingScreen } = await import('../screens/CookingScreen/CookingScreen')
      return { Component: CookingScreen }
    },
  },
  {
    loader: requireMember,
    children: [
      { path: paths.newRecipe, lazy: lazyRecipeEditor },
      { path: ROUTE_PATTERNS.editRecipe, lazy: lazyRecipeEditor },
      {
        path: paths.twoFactorSetup,
        lazy: async () => {
          const { TwoFactorSetupScreen } =
            await import('../screens/TwoFactorSetupScreen/TwoFactorSetupScreen')
          return { Component: TwoFactorSetupScreen }
        },
      },
    ],
  },
  ...styleguideRoutes,
]

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    HydrateFallback: RootFallback,
    errorElement: <RouteError />,
    children: [
      {
        element: <AppShell />,
        // Inside the shell, so that a failing page keeps the navigation around its error.
        children: [{ errorElement: <RouteError />, children: pagesWithNavigation }],
      },
      { errorElement: <RouteError />, children: [administration, ...fullScreenPages] },
    ],
  },
]
