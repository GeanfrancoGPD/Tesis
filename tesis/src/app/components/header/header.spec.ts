import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { signal } from '@angular/core';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AudioService } from '../../services/audioService';
import { UsuarioService } from '../../services/usuarioService';
import { HeaderComponent } from './header';

describe('HeaderComponent', () => {
  let fixture: ComponentFixture<HeaderComponent>;
  let logout: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    logout = vi.fn(() => of({}));
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [
        provideRouter([]),
        {
          provide: AudioService,
          useValue: { silenciado: signal(false), alternarSilencio: vi.fn() },
        },
        { provide: UsuarioService, useValue: { logout } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    fixture.componentRef.setInput('estaAutenticado', true);
    fixture.detectChanges();
  });

  it('opens the avatar menu and logs out', async () => {
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture.nativeElement.querySelector('.avatar-ring').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Cerrar sesión');

    fixture.nativeElement.querySelector('.logout-button').click();
    await fixture.whenStable();

    expect(logout).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledWith(['/auth']);
    expect(fixture.nativeElement.querySelector('.avatar-menu')).toBeNull();
  });

  it('shows an error when logout fails', () => {
    logout.mockReturnValue(throwError(() => new Error('logout failed')));

    fixture.nativeElement.querySelector('.avatar-ring').click();
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.logout-button').click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain(
      'No se pudo cerrar la sesión',
    );
  });
});
