import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';
import { shelterApprovalGuard } from './core/guards/shelter-approval-guard';

export const routes: Routes = [
    // Public and adopter routes
    {
        path: '',
        loadComponent: () =>
            import('./layouts/public-layout/public-layout')
                .then(loadedModule => loadedModule.PublicLayout),
        children: [
            {
                path: '',
                pathMatch: 'full',
                loadComponent: () =>
                    import('./features/home/pages/home/home')
                        .then(loadedModule => loadedModule.Home)
            },
            {
                path: 'adoptar',
                loadComponent: () =>
                    import('./features/cats/pages/cat-list/cat-list')
                        .then(loadedModule => loadedModule.CatList)
            },
            {
                path: 'adoptar/:id',
                loadComponent: () =>
                    import('./features/cats/pages/cat-detail/cat-detail')
                        .then(loadedModule => loadedModule.CatDetail)
            },
            {
                path: 'auth',
                loadComponent: () =>
                    import('./features/auth/pages/auth/auth')
                        .then(loadedModule => loadedModule.Auth)
            },

            // Public legal documents
            {
                path: 'terminos-y-condiciones',
                title: 'Términos y condiciones | NOI',
                loadComponent: () =>
                    import('./features/legal/pages/terms-and-conditions/terms-and-conditions')
                        .then(loadedModule => loadedModule.TermsAndConditions)
            },
            {
                path: 'politica-de-privacidad',
                title: 'Política de privacidad | NOI',
                loadComponent: () =>
                    import('./features/legal/pages/privacy-policy/privacy-policy')
                        .then(loadedModule => loadedModule.PrivacyPolicy)
            },

            // Private adopter routes
            {
                path: 'favoritos',
                canActivate: [
                    authGuard,
                    roleGuard('ADOPTER')
                ],
                loadComponent: () =>
                    import('./features/favorites/pages/favorites/favorites')
                        .then(loadedModule => loadedModule.Favorites)
            },
            {
                path: 'match',
                canActivate: [
                    authGuard,
                    roleGuard('ADOPTER')
                ],
                loadComponent: () =>
                    import('./features/match/pages/match/match')
                        .then(loadedModule => loadedModule.Match)
            },
            {
                path: 'mi-cuenta',
                canActivate: [
                    authGuard,
                    roleGuard('ADOPTER')
                ],
                loadComponent: () =>
                    import('./features/profile/pages/profile/profile')
                        .then(loadedModule => loadedModule.Profile)
            }
        ]
    },

    // Shelter routes
    {
        path: 'protectora',
        canActivate: [
            authGuard,
            roleGuard('SHELTER')
        ],
        loadComponent: () =>
            import('./layouts/shelter-layout/shelter-layout')
                .then(loadedModule => loadedModule.ShelterLayout),
        children: [
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full'
            },
            {
                path: 'dashboard',
                loadComponent: () =>
                    import('./features/shelter/pages/shelter-dashboard/shelter-dashboard')
                        .then(loadedModule => loadedModule.ShelterDashboard)
            },
            {
                path: 'mis-gatos',
                loadComponent: () =>
                    import('./features/shelter/pages/shelter-cats/shelter-cats')
                        .then(loadedModule => loadedModule.ShelterCats)
            },
            {
                path: 'publicar-gato',
                canActivate: [shelterApprovalGuard],
                loadComponent: () =>
                    import('./features/shelter/pages/publish-cat/publish-cat')
                        .then(loadedModule => loadedModule.PublishCat)
            },
            {
                path: 'solicitudes',
                loadComponent: () =>
                    import('./features/shelter/pages/shelter-requests/shelter-requests')
                        .then(loadedModule => loadedModule.ShelterRequests)
            },
            {
                path: 'mi-protectora',
                loadComponent: () =>
                    import('./features/shelter/pages/shelter-profile/shelter-profile')
                        .then(loadedModule => loadedModule.ShelterProfile)
            }
        ]
    },

    // Admin routes
    {
        path: 'admin',
        canActivate: [
            authGuard,
            roleGuard('ADMIN')
        ],
        loadComponent: () =>
            import('./layouts/admin-layout/admin-layout')
                .then(loadedModule => loadedModule.AdminLayout),
        children: [
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full'
            },
            {
                path: 'dashboard',
                loadComponent: () =>
                    import('./features/admin/pages/admin-dashboard/admin-dashboard')
                        .then(loadedModule => loadedModule.AdminDashboard)
            },
            {
                path: 'verificaciones',
                loadComponent: () =>
                    import('./features/admin/pages/shelter-verifications/shelter-verifications')
                        .then(loadedModule => loadedModule.ShelterVerifications)
            },
            {
                path: 'protectoras',
                loadComponent: () =>
                    import('./features/admin/pages/shelter-management/shelter-management')
                        .then(loadedModule => loadedModule.ShelterManagement)
            }
        ]
    },

    // Not found route
    {
        path: '**',
        loadComponent: () =>
            import('./features/not-found/pages/not-found/not-found')
                .then(loadedModule => loadedModule.NotFound)
    }
];