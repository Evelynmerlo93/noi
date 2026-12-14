import { Routes } from '@angular/router';

export const routes: Routes = [
    // Public and adopter routes
    {
        path: '',
        loadComponent: () =>
            import('./layouts/public-layout/public-layout')
                .then(m => m.PublicLayout),
        children: [
            {
                path: '',
                pathMatch: 'full',
                loadComponent: () =>
                    import('./features/home/pages/home/home')
                        .then(m => m.Home)
            },
            {
                path: 'adoptar',
                loadComponent: () =>
                    import('./features/cats/pages/cat-list/cat-list')
                        .then(m => m.CatList)
            },
            {
                path: 'adoptar/:id',
                loadComponent: () =>
                    import('./features/cats/pages/cat-detail/cat-detail')
                        .then(m => m.CatDetail)
            },
            {
                path: 'auth',
                loadComponent: () =>
                    import('./features/auth/pages/auth/auth')
                        .then(m => m.Auth)
            },
            {
                path: 'favoritos',
                loadComponent: () =>
                    import('./features/favorites/pages/favorites/favorites')
                        .then(m => m.Favorites)
            },
            {
                path: 'match',
                loadComponent: () =>
                    import('./features/match/pages/match/match')
                        .then(m => m.Match)
            },
            {
                path: 'mi-cuenta',
                loadComponent: () =>
                    import('./features/profile/pages/profile/profile')
                        .then(m => m.Profile)
            }
        ]
    },

    // Shelter routes
    {
        path: 'protectora',
        loadComponent: () =>
            import('./layouts/shelter-layout/shelter-layout')
                .then(m => m.ShelterLayout),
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
                        .then(m => m.ShelterDashboard)
            },
            {
                path: 'mis-gatos',
                loadComponent: () =>
                    import('./features/shelter/pages/shelter-cats/shelter-cats')
                        .then(m => m.ShelterCats)
            },
            {
                path: 'publicar-gato',
                loadComponent: () =>
                    import('./features/shelter/pages/publish-cat/publish-cat')
                        .then(m => m.PublishCat)
            },
            {
                path: 'solicitudes',
                loadComponent: () =>
                    import('./features/shelter/pages/shelter-requests/shelter-requests')
                        .then(m => m.ShelterRequests)
            },
            {
                path: 'mi-protectora',
                loadComponent: () =>
                    import('./features/shelter/pages/shelter-profile/shelter-profile')
                        .then(m => m.ShelterProfile)
            }
        ]
    },

    // Admin routes
    {
        path: 'admin',
        loadComponent: () =>
            import('./layouts/admin-layout/admin-layout')
                .then(m => m.AdminLayout),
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
                        .then(m => m.AdminDashboard)
            },
            {
                path: 'verificaciones',
                loadComponent: () =>
                    import('./features/admin/pages/shelter-verifications/shelter-verifications')
                        .then(m => m.ShelterVerifications)
            },
            {
                path: 'protectoras',
                loadComponent: () =>
                    import('./features/admin/pages/shelter-management/shelter-management')
                        .then(m => m.ShelterManagement)
            }
        ]
    },

    // Not found route
    {
        path: '**',
        loadComponent: () =>
            import('./features/not-found/pages/not-found/not-found')
                .then(m => m.NotFound)
    }
];