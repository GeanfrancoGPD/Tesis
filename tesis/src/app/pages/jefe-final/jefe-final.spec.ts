import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JefeFinal } from './jefe-final';

describe('JefeFinal', () => {
  let component: JefeFinal;
  let fixture: ComponentFixture<JefeFinal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JefeFinal],
    }).compileComponents();

    fixture = TestBed.createComponent(JefeFinal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
