import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShelterManagement } from './shelter-management';

describe('ShelterManagement', () => {
  let component: ShelterManagement;
  let fixture: ComponentFixture<ShelterManagement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShelterManagement],
    }).compileComponents();

    fixture = TestBed.createComponent(ShelterManagement);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
