import {
    ComponentFixture,
    TestBed,
} from '@angular/core/testing';

import { provideRouter } from '@angular/router';

import { TermsAndConditions } from './terms-and-conditions';

describe('TermsAndConditions', () => {
    let fixture: ComponentFixture<TermsAndConditions>;
    let component: TermsAndConditions;
    let element: HTMLElement;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TermsAndConditions],
            providers: [
                provideRouter([]),
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(
            TermsAndConditions,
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
        ).toBe('Términos y condiciones');
    });

    it('should display the current terms version', () => {
        expect(
            element.querySelector('.document-version')?.textContent,
        ).toContain('Versión 1.0');
    });

    it('should identify the application as an academic demonstration', () => {
        expect(element.textContent)
            .toContain('Demostración académica');

        expect(element.textContent)
            .toContain('no gestiona adopciones reales');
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

    it('should provide a link to the privacy policy', () => {
        const link = element.querySelector<HTMLAnchorElement>(
            'a[href="/politica-de-privacidad"]',
        );

        expect(link).not.toBeNull();

        expect(link?.textContent?.trim())
            .toBe('política de privacidad');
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