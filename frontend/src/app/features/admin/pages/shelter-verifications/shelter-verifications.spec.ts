import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShelterVerifications } from './shelter-verifications';

describe('ShelterVerifications', () => {
  let component: ShelterVerifications;
  let fixture: ComponentFixture<ShelterVerifications>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShelterVerifications],
    }).compileComponents();

    fixture = TestBed.createComponent(ShelterVerifications);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
