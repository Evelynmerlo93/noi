import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PublishCat } from './publish-cat';

describe('PublishCat', () => {
  let component: PublishCat;
  let fixture: ComponentFixture<PublishCat>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PublishCat],
    }).compileComponents();

    fixture = TestBed.createComponent(PublishCat);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
