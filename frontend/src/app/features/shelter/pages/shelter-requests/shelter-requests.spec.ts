import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShelterRequests } from './shelter-requests';

describe('ShelterRequests', () => {
  let component: ShelterRequests;
  let fixture: ComponentFixture<ShelterRequests>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShelterRequests],
    }).compileComponents();

    fixture = TestBed.createComponent(ShelterRequests);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
