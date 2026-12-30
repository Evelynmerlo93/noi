import type { CatalogueCat } from './cat-catalogue';
import type { CatDetailData } from './cat-detail';

export interface FavoriteCat extends CatalogueCat {
    status: CatDetailData['status'];
}

export interface Favorite {
    catId: string;
    createdAt: string;
    cat: FavoriteCat;
}

export interface AddFavoriteResponse {
    catId: string;
    isFavorite: boolean;
}