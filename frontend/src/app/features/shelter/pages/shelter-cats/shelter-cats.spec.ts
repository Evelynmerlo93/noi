import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShelterCats } from './shelter-cats';

describe('ShelterCats', () => {
  let component: ShelterCats;
  let fixture: ComponentFixture<ShelterCats>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShelterCats],
    }).compileComponents();

    fixture = TestBed.createComponent(ShelterCats);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
