import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShelterProfile } from './shelter-profile';

describe('ShelterProfile', () => {
  let component: ShelterProfile;
  let fixture: ComponentFixture<ShelterProfile>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShelterProfile],
    }).compileComponents();

    fixture = TestBed.createComponent(ShelterProfile);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
