import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { SalaGeneral } from './sala-general';

describe('SalaGeneral', () => {
  let component: SalaGeneral;
  let fixture: ComponentFixture<SalaGeneral>;
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SalaGeneral],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    httpTesting = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(SalaGeneral);
    component = fixture.componentInstance;
    httpTesting
      .expectOne(`${environment.API_URL}gamificacion/mundos`)
      .flush({
        success: true,
        data: {
          mundos: [],
          gemas_desbloqueadas: 0,
          total_gemas: 0,
          jefe_final_desbloqueado: false,
        },
      });
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => httpTesting.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
