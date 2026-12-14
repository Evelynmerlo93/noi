import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShelterLayout } from './shelter-layout';

describe('ShelterLayout', () => {
  let component: ShelterLayout;
  let fixture: ComponentFixture<ShelterLayout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShelterLayout],
    }).compileComponents();

    fixture = TestBed.createComponent(ShelterLayout);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
