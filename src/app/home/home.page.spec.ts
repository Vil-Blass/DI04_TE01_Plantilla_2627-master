import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlertController, LoadingController, ModalController, ToastController } from '@ionic/angular';

import { Restaurante } from '../interface/restaurante';
import { GraficosInformeService } from '../services/graficos-informe.service';
import { InformeService } from '../services/informe.service';
import { RestauranteService } from '../services/restaurante.service';
import restaurantesJSON from '../../assets/datos/restaurantes.json';
import { HomePage } from './home.page';

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [
        { provide: AlertController, useValue: {} },
        { provide: GraficosInformeService, useValue: {} },
        { provide: InformeService, useValue: {} },
        { provide: LoadingController, useValue: {} },
        { provide: ModalController, useValue: {} },
        { provide: RestauranteService, useValue: {} },
        { provide: ToastController, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('sorts Michelin distinctions numerically', () => {
    const restaurantes = restaurantesJSON as Restaurante[];
    component.restaurantesCargados.set([
      { ...restaurantes[0], documentName: 'Diez estrellas', michelinStar: '10' },
      { ...restaurantes[1], documentName: 'Dos estrellas', michelinStar: '2' },
    ]);
    component.sortColumna.set('michelinStar');
    component.sortDireccion.set('asc');

    expect(component.restaurantesFiltrados().map(restaurante => restaurante.documentName))
      .toEqual(['Dos estrellas', 'Diez estrellas']);
  });
});
