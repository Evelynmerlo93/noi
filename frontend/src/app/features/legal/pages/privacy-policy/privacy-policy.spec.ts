import {
    ComponentFixture,
    TestBed,
} from '@angular/core/testing';

import { provideRouter } from '@angular/router';

import { PrivacyPolicy } from './privacy-policy';

describe('PrivacyPolicy', () => {
    let fixture: ComponentFixture<PrivacyPolicy>;
    let component: PrivacyPolicy;
    let element: HTMLElement;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PrivacyPolicy],
            providers: [
                provideRouter([]),
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(
            PrivacyPolicy,
        );

        component = fixture.componentInstance;
        element = fixture.nativeElement;

        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should display the document title', () => {
        expect(
            element.querySelector('h1')?.textContent?.trim(),
        ).toBe('Política de privacidad');
    });

    it('should display the current document version', () => {
        expect(
            element.querySelector('.document-version')?.textContent,
        ).toContain('Versión 1.0');
    });

    it('should identify the application as an academic demonstration', () => {
        expect(element.textContent)
            .toContain('Demostración académica');

        expect(element.textContent)
            .toContain('Este entorno está destinado a pruebas');
    });

    it('should explain the types of data used during registration', () => {
        expect(element.textContent)
            .toContain('Nombre y apellidos de prueba');

        expect(element.textContent)
            .toContain('Correo electrónico de prueba');

        expect(element.textContent)
            .toContain('Fecha y versión de aceptación de términos');
    });

    it('should identify the technology services used by NOI', () => {
        expect(element.textContent)
            .toContain('Firebase Authentication: autenticación');

        expect(element.textContent)
            .toContain('Supabase: almacenamiento de datos');

        expect(element.textContent)
            .toContain('Cloudinary: gestión de imágenes');

        expect(element.textContent)
            .toContain('Render: alojamiento del backend');

        expect(element.textContent)
            .toContain('Vercel: alojamiento del frontend');
    });

    it('should associate the document with its accessible title', () => {
        const article = element.querySelector('article');
        const title = element.querySelector('h1');

        expect(title?.id).toBe('legal-title');

        expect(
            article?.getAttribute('aria-labelledby'),
        ).toBe(title?.id);
    });

    it('should provide a link back to registration', () => {
        const link = element.querySelector<HTMLAnchorElement>(
            '.back-link',
        );

        expect(link?.getAttribute('href')).toBe('/auth');

        expect(link?.textContent)
            .toContain('Volver al registro');
    });

    it('should display the NOI logo with alternative text', () => {
        const logo = element.querySelector<HTMLImageElement>(
            '.legal-logo',
        );

        expect(logo?.getAttribute('src'))
            .toBe('images/noi-logo.svg');

        expect(logo?.getAttribute('alt')).toBe('NOI');
    });
});