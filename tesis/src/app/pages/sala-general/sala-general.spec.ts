import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SalaGeneral } from './sala-general';

describe('SalaGeneral', () => {
  let component: SalaGeneral;
  let fixture: ComponentFixture<SalaGeneral>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SalaGeneral],
    }).compileComponents();

    fixture = TestBed.createComponent(SalaGeneral);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
