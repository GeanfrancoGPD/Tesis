import { Component } from '@angular/core';
import { HeaderComponent } from '../../components/header/header';
import { Footer } from '../../components/footer/footer';
import { HomeHero } from '../../components/organism/home-hero/home-hero';
import { LearningWorlds } from '../../components/organism/learning-worlds/learning-worlds';
import { ProjectProblems } from '../../components/organism/project-problems/project-problems';
import { TemaService } from '../../services/themeService';
import { UsuarioService } from '../../services/usuarioService';

@Component({
  imports: [HeaderComponent, Footer, HomeHero, ProjectProblems, LearningWorlds],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
  standalone: true,
})
export class Home {
  constructor(
    public temaService: TemaService,
    public usuarioService: UsuarioService,
  ) {}
}
